/** @jsxImportSource @opentui/solid */
import type { AssistantMessage } from "@opencode-ai/sdk/v2";
import type {
  TuiPlugin,
  TuiPluginApi,
  TuiSlotPlugin,
} from "@opencode-ai/plugin/tui";
import { createMemo } from "solid-js";

const id = "oc-plugin-cache-stats";

function CacheStats(props: { api: TuiPluginApi; session_id: string }) {
  const theme = () => props.api.theme.current;
  const msg = createMemo(() =>
    props.api.state.session.messages(props.session_id),
  );

  const lastAssistant = createMemo(() => {
    const messages = msg();
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") {
        const m = messages[i] as AssistantMessage;
        if (!m.time.completed) continue;
        return m;
      }
    }
    return null;
  });

  const isHit = createMemo(() => {
    const last = lastAssistant();
    if (!last) return false;
    const total = last.tokens.input + last.tokens.cache.read;
    if (total === 0) return false;
    return last.tokens.cache.read / total >= 0.01;
  });

  const lastPercent = createMemo(() => {
    const last = lastAssistant();
    if (!last) return 0;
    const total = last.tokens.input + last.tokens.cache.read;
    if (total === 0) return 0;
    return Math.round((last.tokens.cache.read / total) * 100);
  });

  const stats = createMemo(() => {
    const assistant = msg().filter(
      (m): m is AssistantMessage => m.role === "assistant",
    );
    if (assistant.length === 0) return { read: 0, fresh: 0, percent: 0 };

    let cacheRead = 0;
    let fresh = 0;

    for (const m of assistant) {
      cacheRead += m.tokens.cache.read;
      fresh += m.tokens.input;
    }

    const totalInput = fresh + cacheRead;
    const percent =
      totalInput > 0 ? Math.round((cacheRead / totalInput) * 100) : 0;

    return { read: cacheRead, fresh, percent };
  });

  return (
    <box flexDirection="column">
      <text fg={theme().text}>
        <b>Cache</b>
      </text>
      <box flexDirection="row">
        <text fg={isHit() ? theme().success : theme().error}>
          {isHit() ? "Hit" : "Miss"}
        </text>
        <text fg={theme().textMuted}> ({lastPercent()}%)</text>
      </box>
      <text fg={theme().textMuted}>
        Session: {stats().percent}% ({stats().read.toLocaleString()}/
        {(stats().read + stats().fresh).toLocaleString()})
      </text>
    </box>
  );
}

const tui: TuiPlugin = async (api, options) => {
  if (options?.enabled === false) return;

  const plugin: TuiSlotPlugin = {
    order: 50,
    slots: {
      sidebar_content(_ctx, props) {
        return <CacheStats api={api} session_id={props.session_id} />;
      },
    },
  };

  api.slots.register(plugin);
};

export default { id, tui };
