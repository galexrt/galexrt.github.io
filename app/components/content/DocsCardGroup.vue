<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content';

const route = useRoute();

const { data: navigation } = await useAsyncData('docs-card-group-navigation', () =>
    queryCollectionNavigation('docs', ['description']),
);

function findItem(items: ContentNavigationItem[], path: string): ContentNavigationItem | undefined {
    for (const item of items) {
        if (item.path === path && item.page !== false) {
            return item;
        }

        const match = item.children && findItem(item.children, path);
        if (match) {
            return match;
        }
    }
}

function pageCount(item: ContentNavigationItem): number {
    return item.children?.reduce((count, child) => count + (child.page === false ? pageCount(child) : 1), 0) ?? 0;
}

function firstPage(item: ContentNavigationItem): ContentNavigationItem | undefined {
    if (item.page !== false) {
        return item;
    }

    for (const child of item.children ?? []) {
        const page = firstPage(child);
        if (page) {
            return page;
        }
    }
}

const cards = computed(() => {
    const currentItem = findItem(navigation.value ?? [], route.path);

    return (currentItem?.children ?? [])
        .filter((item) => item.path !== route.path)
        .map((item) => {
            const isDirectory = item.page === false;
            const count = pageCount(item);
            const firstChildPage = firstPage(item);

            return {
                title: item.title,
                description: isDirectory
                    ? `${count} ${count === 1 ? 'page' : 'pages'}`
                    : (item.description as string | undefined),
                icon: (item.icon as string | undefined) ?? (isDirectory ? 'i-ph-folder' : 'i-ph-file-text'),
                ...(firstChildPage ? { to: firstChildPage.path } : {}),
            };
        });
});
</script>

<template>
    <UPageGrid v-if="cards.length" class="not-prose">
        <UPageCard v-for="card in cards" :key="card.title" v-bind="card" spotlight />
    </UPageGrid>
</template>
