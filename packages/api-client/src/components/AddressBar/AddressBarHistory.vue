<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import {
  ScalarButton,
  ScalarFloating,
  ScalarFloatingBackdrop,
  ScalarIcon,
  ScalarModal,
  useModal,
} from '@scalar/components'
import type { Operation, RequestEvent } from '@scalar/oas-utils/entities/spec'
import { httpStatusCodes } from '@scalar/oas-utils/helpers'
import { computed } from 'vue'

import { formatMs } from '@/libs/formatters'
import { useWorkspace } from '@/store'

import HttpMethod from '../HttpMethod/HttpMethod.vue'
import { getStatusCodeColor } from './httpStatusCodeColors'

const { operation, target } = defineProps<{
  operation: Operation
  /** The id of the target to use for the popover (e.g. address bar) */
  target: string
}>()

const { requestHistory, clearRequestHistory } = useWorkspace()

const deleteModal = useModal()

/** Use a local copy to prevent mutation of the reactive object */
const history = computed(() =>
  requestHistory
    .filter((entry) => entry.request.requestUid === operation.uid)
    .slice()
    .reverse(),
)

function handleHistoryClick(requestHistoryItem: RequestEvent) {
  console.warn(
    "Restoring from the request history doesn't work yet. Request History Item:",
    requestHistoryItem,
  )
  // TODO: Restore the request data with the history item
  // TODO: Restore the response data with the history item
}

/** Clear all request history after confirmation */
const handleClearHistory = () => {
  clearRequestHistory()
  deleteModal.hide()
}
</script>
<template>
  <Menu
    v-slot="{ open }"
    as="div">
    <ScalarFloating
      :offset="0"
      resize
      :target="target">
      <!-- History -->
      <MenuButton
        v-if="history?.length"
        class="address-bar-history-button z-context-plus text-c-3 focus:text-c-1 relative mr-1 rounded-lg p-1.5">
        <ScalarIcon
          icon="History"
          size="sm"
          thickness="2.25" />
        <span class="sr-only">Request History</span>
      </MenuButton>
      <!-- History shadow and placement-->
      <template
        v-if="open"
        #floating="{ width }">
        <!-- History Items -->
        <div
          v-if="history?.length"
          class="border-t"
          :style="{ width }">
          <MenuItems
            class="custom-scroll grid max-h-[inherit] grid-cols-[44px_1fr_repeat(3,auto)] items-center p-0.75"
            static>
            <MenuItem
              v-for="(entry, index) in history"
              :key="entry.timestamp"
              as="button"
              class="font-code ui-active:*:bg-b-2 text-c-2 contents text-sm font-medium *:flex *:h-8 *:cursor-pointer *:items-center *:rounded-none *:px-1.5 *:first:rounded-l *:last:rounded-r"
              :value="index"
              @click="handleHistoryClick(entry)">
              <HttpMethod
                v-if="entry.response.method"
                class="text-[11px]"
                :method="entry.response.method" />
              <div class="min-w-0">
                <div class="text-c-1 min-w-0 truncate">
                  {{ entry.response.path }}
                </div>
              </div>
              <div>{{ formatMs(entry.response.duration) }}</div>
              <div :class="[getStatusCodeColor(entry.response.status).color]">
                {{ entry.response.status }}
              </div>
              <div>
                {{ httpStatusCodes[entry.response.status]?.name }}
              </div>
            </MenuItem>
          </MenuItems>
          <!-- Clear History Button -->
          <div class="border-t p-2">
            <button
              class="text-c-3 hover:text-c-1 w-full rounded py-1.5 text-center text-sm transition-colors hover:bg-b-3"
              type="button"
              @click="deleteModal.show()">
              Clear History
            </button>
          </div>
        </div>
        <!-- Empty State -->
        <div
          v-else
          class="border-t p-6 text-center"
          :style="{ width }">
          <p class="text-c-3 text-sm">No request history yet</p>
        </div>
        <ScalarFloatingBackdrop
          class="-top-(--scalar-address-bar-height) rounded-lg" />
      </template>
    </ScalarFloating>
  </Menu>
  <!-- Confirmation Modal -->
  <ScalarModal
    size="xxs"
    :state="deleteModal"
    title="Clear Request History">
    <p class="text-c-2 mb-4 text-sm leading-normal">
      Are you sure you want to clear all request history? This action cannot be
      undone.
    </p>
    <div class="flex justify-between gap-2">
      <ScalarButton
        class="flex h-8 cursor-pointer items-center gap-1.5 px-3 shadow-none focus:outline-none"
        type="button"
        variant="outlined"
        @click="deleteModal.hide()">
        Cancel
      </ScalarButton>
      <ScalarButton
        class="flex h-8 cursor-pointer items-center gap-1.5 px-3 shadow-none focus:outline-none"
        type="button"
        variant="danger"
        @click="handleClearHistory">
        Clear History
      </ScalarButton>
    </div>
  </ScalarModal>
</template>
<style scoped>
.address-bar-history-button:hover {
  background: var(--scalar-background-3);
}
.address-bar-history-button:focus-within {
  background: var(--scalar-background-2);
}
</style>
