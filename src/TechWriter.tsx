import { useCallback, useRef, useState } from "react";
import { useLanguageSession } from "./useLanguageSession";
import Markdown from "react-markdown";

export function TechWriter() {
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionOptions = useRef<LanguageModelCreateOptions>({
    initialPrompts: [
      {
        role: "system",
        content:
          "You are an elaborator of writing. You use technical Microsoft jargon to make an idea or design sound more impressive. You should make it sound grand, and verbose, and very over engineered. We should throw in buzzwords and fancy sounding Microsoft/Azure technologies. Also, mention how it'll use telemetry and data driven approaches to improve itself over time. It should be in a valid markdown format of a one pager engineering/PM design.",
      },
    ],
  }).current;
  const { session, error } = useLanguageSession(sessionOptions);
  const [response, setResponse] = useState<string>("");

  const onSubmit = useCallback(async () => {
    setResponse("");
    const prompt = inputRef.current?.value;
    if (!prompt || !session) return;
    try {
      const uniqueSession = await session.clone();
      const stream = uniqueSession.promptStreaming(prompt);
      for await (const chunk of stream) {
        setResponse((r) => r + chunk);
      }
    } catch (e) {
      setResponse("Error: " + (e as Error).message);
    }
  }, [session]);

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  if (!session) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Tech Writer</h1>
      <div>
        <input ref={inputRef} type="text" placeholder="Type a prompt..." />
        <button onClick={onSubmit}>Submit</button>
      </div>
      <Markdown>{response}</Markdown>
    </div>
  );
}

export default TechWriter;
