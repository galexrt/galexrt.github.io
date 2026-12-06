<script setup lang="ts">
const links = [
    {
        label: 'About',
        to: '/about',
    },
    {
        label: 'Site Notice/Imprint',
        to: '/site-notice',
    },
    {
        label: 'Privacy Policy',
        to: '/privacy-policy',
    },
];
</script>

<template>
    <USeparator class="h-px" />
    <UFooter :ui="{ top: 'border-b border-[var(--ui-border)]' }">
        <template #left>
            <p class="text-sm text-gray-500 dark:text-gray-400">
                Copyright © {{ new Date().getFullYear() }} Alexander Trost. All rights reserved.
            </p>
        </template>

        <UNavigationMenu :items="links" class="print:hidden" variant="pill" />

        <template #right>
            <UColorModeButton class="print:hidden" size="sm" />

            <UButton
                class="print:hidden"
                to="https://github.com/galexrt"
                target="_blank"
                icon="i-simple-icons-github"
                aria-label="GitHub"
                color="neutral"
                variant="ghost"
            />
        </template>
    </UFooter>
</template>
