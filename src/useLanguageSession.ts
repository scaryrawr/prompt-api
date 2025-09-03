import { useEffect, useMemo, useState } from "react";

export const useLanguageSession = (options: LanguageModelCreateOptions) => {
  const [session, setSession] = useState<LanguageModel | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const sessionPromise: Promise<LanguageModel> = useMemo(() => {
    // Access via globalThis to avoid ReferenceError in environments
    // where the experimental LanguageModel API is not available.
    const LM = (globalThis as any).LanguageModel as
      | { create: (opts: LanguageModelCreateOptions) => Promise<LanguageModel> }
      | undefined;
    return Promise.resolve().then(() => {
      if (!LM) {
        throw new Error(
          "LanguageModel API is not available in this environment. Use a compatible Chromium build or enable the relevant flags."
        );
      }
      return LM.create(options);
    });
  }, [options]);

  useEffect(() => {
    let disposed = false;
    sessionPromise
      .then((session) => {
        !disposed && setSession(session);
      })
      .catch((error) => {
        !disposed && setError(error as Error);
      });
    return () => {
      disposed = true;
    };
  }, [sessionPromise]);

  useEffect(() => {
    if (session) {
      return () => {
        session.destroy();
      };
    }
  }, [session]);

  return { session, error };
};
