import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguageSession } from "./useLanguageSession";
import {
  Text,
  Textarea,
  type TextareaOnChangeData,
} from "@fluentui/react-components";
import z from "zod";

const FriendlinessMeterSchema = z.object({
  emoji: z.string().describe("An emoji representing friendliness."),
  friendliness: z
    .number()
    .min(0)
    .max(100)
    .describe(
      "A percentage representing the user's current mood between 0 and 100"
    ),
});

type FriendlinessMeter = z.infer<typeof FriendlinessMeterSchema>;

export function SentimentAnalysis() {
  const [friendliness, setFriendliness] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [response, setResponse] = useState<string>("");
  const options = useMemo<LanguageModelCreateOptions>(
    () => ({
      initialPrompts: [
        {
          role: "system",
          content:
            "You are an emoji generator. Given a message from the user, you call the friendliness_meter tool with a percentage of how friendly the message is. You MUST call the friendliness_meter tool.",
        },
      ],
      tools: [
        {
          name: "friendliness_meter",
          description:
            "Provides the user with an emoji representing their current mood based on the comment they are writing.",
          inputSchema: z.toJSONSchema(FriendlinessMeterSchema),
          execute: async (args: FriendlinessMeter) => {
            const { friendliness } = FriendlinessMeterSchema.parse(args);
            setFriendliness(friendliness);
            return "OK";
          },
        },
      ],
    }),
    []
  );
  const { session, error } = useLanguageSession(options);

  const onChange = useCallback(
    (
      _: React.ChangeEvent<HTMLTextAreaElement>,
      { value }: TextareaOnChangeData
    ) => {
      setComment(value);
    },
    []
  );

  useEffect(() => {
    if (!comment || !session) return;
    const abortController = new AbortController();

    // debounce
    const timeout = setTimeout(() => {
      session
        .prompt(
          `The user's is wanting to comment on a PR with the following message
          
          <message>
          ${comment}
          </message>

          Please judge the friendliness of this message.
          `,
          {
            responseConstraint: z.toJSONSchema(FriendlinessMeterSchema),
            signal: abortController.signal,
          }
        )
        .then((response) => {
          if (abortController.signal.aborted) return;
          const { emoji, friendliness } = FriendlinessMeterSchema.parse(
            JSON.parse(response)
          );
          setFriendliness(friendliness);
          setResponse(emoji);
        })
        .catch((e) => {
          !abortController.signal.aborted &&
            setResponse("Error: " + (e as Error).message);
        });
    }, 500); // debounce
    return () => {
      abortController.abort();
      clearTimeout(timeout);
    };
  }, [session, comment]);

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  if (!session) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Comment Judge</h1>
      <br />
      <Textarea
        onChange={onChange}
        rows={40}
        cols={120}
        resize="vertical"
      ></Textarea>
      <br />
      <Text>Emotion: {response}</Text>
      <br />
      <Text>Friendliness: {friendliness}%</Text>
    </div>
  );
}

export default SentimentAnalysis;
