<template>
  <div class="tool-root">
    <div class="panel-header" @mousedown.stop="startDrag">
      <button
        class="panel-back-btn"
        @click.stop="$emit('back')"
        :title="$t('widgets.devTools.backToDevTools')"
      >
        <i class="pi pi-angle-left" />
      </button>

      <div class="panel-tabs">
        <button
          class="panel-tab"
          :class="{ 'panel-tab--active': activeTab === 'live' }"
          @click.stop="activeTab = 'live'"
        >
          <span
            class="panel-title-dot"
            :class="hasSql ? 'dot-active' : 'dot-idle'"
          />
          {{ $t("widgets.devTools.live") }}
          <span v-if="queries.length" class="tab-count">{{
            queries.length
          }}</span>
        </button>
        <button
          class="panel-tab"
          :class="{ 'panel-tab--active': activeTab === 'history' }"
          @click.stop="activeTab = 'history'"
        >
          {{ $t("widgets.devTools.history") }}
          <span v-if="history.length" class="tab-count tab-count--dim">{{
            history.length
          }}</span>
        </button>
      </div>

      <div class="panel-header-actions">
        <template v-if="activeTab === 'live'">
          <button
            class="panel-btn"
            :class="{ 'is-paused': paused }"
            @click.stop="paused = !paused"
            :title="$t('widgets.devTools.pausePolling')"
          >
            <i :class="paused ? 'pi pi-play' : 'pi pi-pause'" />
          </button>
        </template>
        <template v-else>
          <button
            class="panel-btn"
            @click.stop="fetchHistory"
            :title="$t('widgets.devTools.refreshHistory')"
          >
            <i class="pi pi-refresh" />
          </button>
          <button
            class="panel-btn"
            @click.stop="clearHistory"
            :title="$t('widgets.devTools.clearHistory')"
          >
            <i class="pi pi-trash" />
          </button>
        </template>
        <button
          class="panel-btn panel-btn--close"
          @click.stop="$emit('close')"
          :title="$t('common.close')"
        >
          <i class="pi pi-times" />
        </button>
      </div>
    </div>

    <div v-if="activeTab === 'live'" class="panel-body">
      <div v-if="liveError" class="panel-error">{{ liveError }}</div>
      <div v-else-if="!queries.length" class="panel-empty">
        <i class="pi pi-info-circle panel-empty-icon" />
        <span>{{ $t("widgets.devTools.noActiveQueries") }}</span>
      </div>
      <div v-else class="query-list">
        <div
          v-for="q in queries"
          :key="q.pid"
          class="query-item"
          :class="{ 'query-item--waiting': q.waitEventType }"
        >
          <div class="query-meta">
            <span class="meta-pid">{{
              $t("widgets.devTools.sql.pid", { pid: q.pid })
            }}</span>
            <span
              class="meta-duration"
              :class="durationClass(q.durationSeconds)"
            >
              {{ formatDurationSec(q.durationSeconds) }}
            </span>
            <span v-if="extractContext(q.query)" class="meta-context">
              {{ extractContext(q.query) }}
            </span>
            <span v-if="q.waitEventType" class="meta-wait">
              {{
                $t("widgets.devTools.sql.waiting", {
                  event: q.waitEvent || q.waitEventType,
                })
              }}
            </span>
          </div>
          <Codemirror
            :model-value="formatSql(stripContext(q.query))"
            :extensions="sqlExtensions"
            :disabled="true"
            class="query-sql"
          />
        </div>
      </div>
    </div>

    <div v-else-if="activeTab === 'history'" class="panel-body">
      <div v-if="historyError" class="panel-error">{{ historyError }}</div>
      <div v-else-if="historyLoading" class="panel-empty">
        <span>{{ $t("widgets.devTools.loading") }}</span>
      </div>
      <div v-else-if="!history.length" class="panel-empty">
        <i class="pi pi-clock panel-empty-icon" />
        <span>{{ $t("widgets.devTools.noHistory") }}</span>
      </div>
      <div v-else class="query-list">
        <div
          v-for="q in sortedHistory"
          :key="entryKey(q)"
          class="query-item"
          :class="{
            'query-item--error': q.error,
            'query-item--new': newEntryKeys.has(entryKey(q)),
          }"
        >
          <div class="query-meta">
            <span class="meta-time">{{ formatTime(q.startedAt) }}</span>
            <span class="meta-duration" :class="durationClassMs(q.durationMs)">
              {{ formatDurationMs(q.durationMs) }}
            </span>
            <span v-if="q.context" class="meta-context">{{ q.context }}</span>
            <span v-if="q.error" class="meta-error-badge">{{
              $t("widgets.devTools.error")
            }}</span>
          </div>
          <div v-if="q.error" class="query-error-msg">{{ q.error }}</div>
          <pre class="query-sql query-sql--pre">{{ formatSql(q.sql) }}</pre>
        </div>
      </div>
    </div>

    <div class="panel-footer">
      <template v-if="activeTab === 'live'">
        <span class="footer-info">
          {{
            [
              $t("widgets.devTools.pollingEvery", { seconds: intervalSec }),
              lastUpdated &&
                $t("widgets.devTools.updatedAt", { time: lastUpdated }),
            ]
              .filter(Boolean)
              .join(" · ")
          }}
        </span>
        <button
          class="footer-slow-btn"
          :class="{ 'footer-slow-btn--running': slowRunning }"
          @click.stop="triggerSlow"
          :disabled="slowRunning"
        >
          {{
            slowRunning
              ? $t("widgets.devTools.sql.sleepRunning", { seconds: slowSecs })
              : $t("widgets.devTools.sql.runSleep")
          }}
        </button>
      </template>
      <template v-else>
        <span class="footer-info">
          {{
            [
              $t("widgets.devTools.pollingEvery", { seconds: intervalSec }),
              $t("widgets.devTools.sql.queriesMax", {
                count: history.length,
                max: 200,
              }),
              lastHistoryFetch &&
                $t("widgets.devTools.updatedAt", { time: lastHistoryFetch }),
            ]
              .filter(Boolean)
              .join(" · ")
          }}
        </span>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, toRef, onMounted, computed } from "vue";
import { useStore } from "vuex";
import { Codemirror } from "vue-codemirror";
import { sql } from "@codemirror/lang-sql";
import { oneDark } from "@codemirror/theme-one-dark";
import { useSqlTool } from "../../composables/useSqlTool";
import {
  formatDurationSec,
  formatDurationMs,
  formatTime,
  durationClass,
  durationClassMs,
  extractContext,
  stripContext,
  formatSql,
} from "@/shared/lib/formatters";

const props = defineProps({
  intervalSec: { type: Number, default: 2 },
});

defineEmits(["back", "close"]);

const store = useStore();
const startDrag = inject("startDrag");
const sqlExtensions = computed(() => {
  const dark = store.getters.getSettings?.darkMode;
  return dark ? [sql(), oneDark] : [sql()];
});

const {
  activeTab,
  queries,
  liveError,
  paused,
  lastUpdated,
  hasSql,
  history,
  historyError,
  historyLoading,
  lastHistoryFetch,
  newEntryKeys,
  sortedHistory,
  slowSecs,
  slowRunning,
  entryKey,
  fetchHistory,
  clearHistory,
  triggerSlow,
  start,
} = useSqlTool(toRef(props, "intervalSec"));

onMounted(start);
</script>

<style scoped>
.tool-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.query-sql :deep(.cm-editor) {
  border-radius: 0;
  max-height: 220px;
  overflow-y: auto;
}
.query-sql :deep(.cm-scroller) {
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 11px;
  line-height: 1.6;
  padding: 6px 10px;
}
.query-sql :deep(.cm-content) {
  padding: 0;
}
.query-sql :deep(.cm-focused) {
  outline: none;
}
.query-sql :deep(.cm-gutters) {
  display: none;
}
</style>
