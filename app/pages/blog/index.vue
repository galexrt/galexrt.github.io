<script setup lang="ts">
const route = useRoute();

const { data: page } = await useAsyncData('blog', () => queryCollection('blog').first());
if (!page.value) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true });
}

const { data: posts } = await useAsyncData(route.path, () => queryCollection('posts').order('date', 'DESC').all());

useSeoMeta({
    title: page.value.title,
    ogTitle: page.value.title,
    description: page.value.description,
    ogDescription: page.value.description,
});
</script>

<template>
    <UContainer>
        <UPageHeader v-bind="page" :ui="{ title: 'tracking-tight text-balance', description: 'max-w-2xl text-pretty' }">
            <template #links>
                <BlogYearSelector />
            </template>
        </UPageHeader>

        <UPageBody>
            <UBlogPosts>
                <UBlogPost
                    v-for="(post, index) in posts"
                    :key="index"
                    :to="post.path"
                    :title="post.title"
                    :description="post.description"
                    :image="post.image"
                    :date="new Date(post.date).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' })"
                    :authors="post.authors"
                    :badge="post.badge"
                    :orientation="index === 0 ? 'horizontal' : 'vertical'"
                    :class="[index === 0 && 'col-span-full']"
                    variant="naked"
                    :ui="{ description: 'line-clamp-2 text-pretty' }"
                />
            </UBlogPosts>
        </UPageBody>
    </UContainer>
</template>
