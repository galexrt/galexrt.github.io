<script setup lang="ts">
definePageMeta({
    layout: 'docs',
});

const route = useRoute();

const { data: page } = await useAsyncData(route.path, () => queryCollection('docs').path(route.path).first());
if (!page.value) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true });
}

const { data: surround } = await useAsyncData(`${route.path}-surround`, () => {
    return queryCollectionItemSurroundings('docs', route.path, {
        fields: ['description'],
    });
});

useSeoMeta({
    title: page.value.title,
    ogTitle: page.value.title,
    description: page.value.description,
    ogDescription: page.value.description,
});
</script>

<template>
    <UPage v-if="page" class="article-shell">
        <UPageHeader
            :title="page.title"
            :description="page.description"
            :ui="{ title: 'tracking-tight text-balance', description: 'max-w-2xl text-pretty' }"
        />

        <UPageBody prose>
            <ContentRenderer v-if="page.body" :value="page" />

            <USeparator v-if="surround?.length" />

            <UContentSurround :surround="surround" />
        </UPageBody>

        <template v-if="page?.body?.toc?.links?.length" #right>
            <UContentToc :links="page.body.toc.links" highlight />
        </template>
    </UPage>
</template>
