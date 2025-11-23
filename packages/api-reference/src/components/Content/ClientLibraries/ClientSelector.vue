<script setup lang="ts">
import { Tab } from '@headlessui/vue'
import {
  ScalarButton,
  ScalarCombobox,
  ScalarIcon,
  type ScalarComboboxOption,
  type ScalarComboboxOptionGroup,
} from '@scalar/components'
import { ScalarIconCaretDown } from '@scalar/icons'
import type { TargetId } from '@scalar/types/snippetz'
import { computed, ref } from 'vue'

import { useFeaturedHttpClients } from '@/components/Content/ClientLibraries/useFeaturedHttpClients'
import {
  useHttpClientStore,
  type HttpClientState,
} from '@/stores/useHttpClientStore'

defineProps<{
  /** The id of the tab panel that contains for the non featured clients */
  morePanel?: string
}>()

// Use the template store to keep it accessible globally
const {
  httpClient,
  setHttpClient,
  availableTargets,
  getClientTitle,
  getTargetTitle,
} = useHttpClientStore()

const { featuredClients, isFeatured } = useFeaturedHttpClients()

const containerRef = ref<HTMLElement>()

/**
 * Icons have longer names to appear in icon searches, e.g. "javascript-js" instead of just "javascript". This function
 * maps the language key to the icon name.
 */
const getIconByLanguageKey = (targetKey: TargetId) =>
  `programming-language-${targetKey === 'js' ? 'javascript' : targetKey}` as const

const isSelectedClient = (language: HttpClientState) => {
  return (
    language.targetKey === httpClient.targetKey &&
    language.clientKey === httpClient.clientKey
  )
}

/**
 * Transforms availableTargets into ScalarCombobox option groups format.
 * Each language/platform becomes a group with its available clients as options.
 */
const comboboxOptions = computed<ScalarComboboxOptionGroup[]>(() => {
  return availableTargets.value.map((target) => ({
    label: target.title,
    options: target.clients.map((client) => ({
      id: JSON.stringify({
        targetKey: target.key,
        clientKey: client.client,
      }),
      label: getClientTitle({
        targetKey: target.key,
        clientKey: client.client,
      }),
      targetKey: target.key,
      clientKey: client.client,
    })),
  }))
})

/**
 * The currently selected option for the combobox.
 * This represents the active non-featured client.
 */
const selectedOption = computed<ScalarComboboxOption | undefined>(() => {
  if (!httpClient) return undefined

  return {
    id: JSON.stringify(httpClient),
    label: getClientTitle(httpClient),
    targetKey: httpClient.targetKey,
    clientKey: httpClient.clientKey,
  }
})

/**
 * Handles client selection from the combobox.
 * Extracts the targetKey and clientKey from the option and updates the store.
 */
const handleClientSelection = (option: ScalarComboboxOption) => {
  setHttpClient({
    targetKey: option.targetKey as TargetId,
    clientKey: option.clientKey as string,
  })
}
</script>
<template>
  <div
    ref="containerRef"
    class="client-libraries-content">
    <Tab
      v-for="client in featuredClients"
      :key="client.clientKey"
      class="client-libraries rendered-code-sdks"
      :class="{
        'client-libraries__active': isSelectedClient(client),
      }">
      <div :class="`client-libraries-icon__${client.targetKey}`">
        <ScalarIcon
          class="client-libraries-icon"
          :icon="getIconByLanguageKey(client.targetKey)" />
      </div>
      <span class="client-libraries-text">{{ getTargetTitle(client) }}</span>
    </Tab>
    <div
      class="client-libraries client-libraries__select"
      :class="{
        'client-libraries__active': httpClient && !isFeatured(httpClient),
      }">
      <ScalarCombobox
        :aria-controls="morePanel"
        :modelValue="selectedOption"
        :options="comboboxOptions"
        teleport
        placement="bottom-end"
        @update:modelValue="handleClientSelection">
        <ScalarButton
          class="client-libraries-combobox-trigger"
          variant="ghost"
          fullWidth>
          <div
            aria-hidden="true"
            class="client-libraries-icon__more">
            <template v-if="httpClient && !isFeatured(httpClient)">
              <div :class="`client-libraries-icon__${httpClient.targetKey}`">
                <ScalarIcon
                  class="client-libraries-icon"
                  :icon="getIconByLanguageKey(httpClient.targetKey)" />
              </div>
            </template>
            <template v-else>
              <svg
                class="client-libraries-icon"
                height="50"
                role="presentation"
                viewBox="0 0 50 50"
                width="50"
                xmlns="http://www.w3.org/2000/svg">
                <g
                  fill="currentColor"
                  fill-rule="nonzero">
                  <path
                    d="M10.71 25.3a3.87 3.87 0 1 0 7.74 0 3.87 3.87 0 0 0-7.74 0M21.13 25.3a3.87 3.87 0 1 0 7.74 0 3.87 3.87 0 0 0-7.74 0M31.55 25.3a3.87 3.87 0 1 0 7.74 0 3.87 3.87 0 0 0-7.74 0" />
                </g>
              </svg>
            </template>
          </div>
          <span
            v-if="availableTargets.length"
            class="client-libraries-text client-libraries-text-more">
            More
          </span>
          <ScalarIconCaretDown class="client-libraries-caret" />
          <span class="sr-only">Select from all clients</span>
        </ScalarButton>
      </ScalarCombobox>
    </div>
  </div>
</template>
<style scoped>
.client-libraries-content {
  container: client-libraries-content / inline-size;
  display: flex;
  justify-content: center;
  overflow: hidden;
  padding: 0 12px;
  background-color: var(--scalar-background-1);
  border-left: var(--scalar-border-width) solid var(--scalar-border-color);
  border-right: var(--scalar-border-width) solid var(--scalar-border-color);
}
.client-libraries {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  position: relative;
  cursor: pointer;
  white-space: nowrap;
  padding: 8px 2px;
  gap: 6px;
  color: var(--scalar-color-3);
  border-bottom: 1px solid transparent;
  user-select: none;
}
.client-libraries:first-child {
  border-radius: var(--scalar-radius) 0 0 0;
}

.client-libraries:not(.client-libraries__active):hover:before {
  content: '';
  position: absolute;
  width: calc(100% - 4px);
  height: calc(100% - 4px);
  background: var(--scalar-background-2);
  left: 2px;
  top: 2px;
  z-index: 0;
  border-radius: var(--scalar-radius);
}
.client-libraries:active {
  color: var(--scalar-color-1);
}
.client-libraries:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 1px var(--scalar-color-accent);
}
/* remove php and c on mobile */
@media screen and (max-width: 450px) {
  .client-libraries:nth-of-type(4),
  .client-libraries:nth-of-type(5) {
    display: none;
  }
}
.client-libraries-icon {
  max-width: 14px;
  max-height: 14px;
  min-width: 14px;
  width: 100%;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-sizing: border-box;
  color: currentColor;
}
.client-libraries-icon__more svg {
  height: initial;
}
@container client-libraries-content (width < 400px) {
  .client-libraries__select {
    width: fit-content;

    .client-libraries-icon__more + span {
      display: none;
    }
  }
}
@container client-libraries-content (width < 380px) {
  .client-libraries {
    width: 100%;
  }
  .client-libraries span {
    display: none;
  }
}
.client-libraries__active {
  color: var(--scalar-color-1);
  border-bottom: 1px solid var(--scalar-color-1);
}
@keyframes codeloader {
  0% {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(1turn);
  }
}
.client-libraries .client-libraries-text {
  font-size: var(--scalar-small);
  position: relative;
  display: flex;
  align-items: center;
}
.client-libraries__active .client-libraries-text {
  color: var(--scalar-color-1);
  font-weight: var(--scalar-semibold);
}
.client-libraries-combobox-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0;
  height: 100%;
  color: inherit;
  font-size: var(--scalar-small);
  background: transparent;
  border: none;
}
.client-libraries-combobox-trigger:hover {
  background: transparent;
}
.client-libraries-caret {
  width: 10px;
  height: 10px;
  min-width: 10px;
  opacity: 0.6;
}
@media screen and (max-width: 600px) {
  .references-classic .client-libraries {
    flex-direction: column;
  }
}
</style>
