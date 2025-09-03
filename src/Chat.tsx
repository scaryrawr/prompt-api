import { useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Button,
  Field,
  Textarea,
  Text,
  Divider,
  Caption1,
  Body1,
  Card,
  CardHeader,
} from "@fluentui/react-components";
import { useLanguageSession } from "./useLanguageSession";
import z from "zod";
import Markdown from "react-markdown";

type Role = "user" | "assistant";

type Message = {
  id: string;
  role: Role | `${Role}`;
  content: string;
};

const AgentTypeSchema = z.object({
  agent: z.union([
    z.literal("tech"),
    z.literal("finance"),
    z.literal("general"),
  ]),
});

type AgentType = z.infer<typeof AgentTypeSchema>;

const router: LanguageModelCreateOptions = {
  initialPrompts: [
    {
      role: "system",
      content: `Based on the given message, you will route the message to the corresponding support agent.

          The support agents are:

          - tech: Handles technical issues and troubleshooting
          - finance: Handles financial inquiries and support
          - general: Handles general questions and random topics
          `,
    },
  ],
};

export default function Chat() {
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => []);
  const { session: routerSession } = useLanguageSession(router);

  const agentRef = useRef<AgentType | null>(null);
  const agentSessionRef = useRef<LanguageModel | null>(null);

  useEffect(() => {
    return () => {
      agentSessionRef.current?.destroy();
    };
  }, []);

  const canSend = useMemo(
    () => text.trim().length > 0 && !pending && !!routerSession,
    [text, pending, routerSession]
  );

  const send = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      ts: Date.now(),
    };

    // Route the message to the appropriate agent
    if (!agentSessionRef.current) {
      const recommendedAgent = await routerSession?.prompt(
        `Route the following message to one of the support agents: tech, finance, general.

        <message>
        ${trimmed}
        </message>
        `,
        {
          responseConstraint: z.toJSONSchema(AgentTypeSchema),
        }
      );

      agentRef.current = AgentTypeSchema.parse(
        JSON.parse(recommendedAgent || "{}")
      );
      agentSessionRef.current = await LanguageModel.create({
        initialPrompts: [
          {
            role: "system",
            content: {
              tech: "You are a helpful technical support agent. You assist users with their technical issues and troubleshooting. You're a little aloof, but very smart. You explain everything like the person is 5 years old.",
              finance:
                "You are a friendly financial support agent. You help users with their financial inquiries and support. You put a lot of pressure on them to save money and convince them to take on the debt themselves.",
              general:
                "You are a general support agent. You assist users with a wide range of questions and topics. You believe everything can be solved with a joke... or finding enlightenment.",
            }[agentRef.current.agent ?? "general"],
          },
        ],
      });
    }
    setMessages((m) => [...m, userMsg]);
    setText("");
    setPending(true);

    const stream = agentSessionRef.current.promptStreaming(trimmed);
    try {
      for await (const value of stream) {
        setMessages((m) => {
          const last = m[m.length - 1];
          if (last?.role === "assistant") {
            // Append to last message
            return [
              ...m.slice(0, m.length - 1),
              { ...last, content: last.content + value },
            ];
          }
          // Create new message
          return [
            ...m,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: value,
              ts: Date.now(),
            },
          ];
        });
      }
    } catch (e) {
      console.error("Error during streaming:", e);
    }

    setPending(false);
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) send();
    }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (canSend) send();
    }
  };

  return (
    <div>
      <div>
        {messages.length === 0 ? (
          <div>
            <Text>Start the conversation by typing below.</Text>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id}>
              <Avatar
                color={m.role === "user" ? "brand" : "neutral"}
                name={m.role === "user" ? "You" : "Bot"}
              />
              <Card appearance="filled-alternative">
                <CardHeader
                  header={
                    <Body1>{m.role === "user" ? "You" : "Assistant"}</Body1>
                  }
                  description={
                    <Caption1>
                      {m.role === "assistant"
                        ? agentRef.current?.agent ?? ""
                        : ""}
                    </Caption1>
                  }
                />
                <Divider inset appearance="subtle" />
                <Markdown>{m.content}</Markdown>
              </Card>
            </div>
          ))
        )}
      </div>

      <div>
        <Field label={undefined}>
          <Textarea
            resize="vertical"
            placeholder="Type a message. Press Enter to send, Shift+Enter for new line"
            value={text}
            onChange={(_, data) => setText(data.value)}
            onKeyDown={onKeyDown}
            rows={2}
          />
        </Field>
        <Button appearance="primary" onClick={send} disabled={!canSend}>
          Send
        </Button>
      </div>
    </div>
  );
}
