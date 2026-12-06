import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const contentRoot = join(process.cwd(), 'content');
const docsUpdateDates = new Map<string, string>();

function getDocsUpdateDate(file: string): string | undefined {
    const relativeFile = relative(process.cwd(), file);

    if (!docsUpdateDates.has(relativeFile)) {
        try {
            docsUpdateDates.set(
                relativeFile,
                execFileSync('git', ['log', '-1', '--format=%aI', '--', relativeFile], { encoding: 'utf8' }).trim(),
            );
        } catch {
            docsUpdateDates.set(relativeFile, '');
        }
    }

    return docsUpdateDates.get(relativeFile) || undefined;
}

function markdownFiles(directory: string): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const path = join(directory, entry.name);

        if (entry.isDirectory()) {
            return markdownFiles(path);
        }

        return entry.name.endsWith('.md') ? [path] : [];
    });
}

function routeFromContentFile(file: string, root: string, prefix = ''): string {
    const path = relative(root, file).replace(/\\/g, '/').replace(/\.md$/, '');
    const route = path === 'index' ? '' : `/${path}`;

    return `${prefix}${route}` || '/';
}

const staticContentRoutes = [
    '/',
    '/blog',
    '/docs',
    ...readdirSync(join(contentRoot, '3.blog'), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => `/blog/${entry.name}`),
    ...markdownFiles(join(contentRoot, '1.docs')).map((file) =>
        routeFromContentFile(file, join(contentRoot, '1.docs'), '/docs'),
    ),
    ...markdownFiles(join(contentRoot, '3.blog')).map((file) =>
        routeFromContentFile(file, join(contentRoot, '3.blog'), '/blog'),
    ),
    ...markdownFiles(contentRoot)
        .filter((file) => relative(contentRoot, file).split(/[\\/]/).length === 1)
        .map((file) => routeFromContentFile(file, contentRoot).replace(/^\/\d+\./, '/')),
];

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    telemetry: false,
    ssr: true,

    modules: [
        '@nuxt/eslint',
        '@nuxt/image',
        '@nuxt/ui',
        '@nuxt/content',
        '@nuxtjs/robots',
        '@nuxt/fonts',
        '@vueuse/nuxt',
        'nuxt-site-config',
    ],

    hooks: {
        'content:file:afterParse': ({ file, content, collection }) => {
            if (collection.name === 'docs' && file.path) {
                content.updated = getDocsUpdateDate(file.path);
            }
        },
    },

    app: {
        head: {
            charset: 'utf-8',
            viewport: 'width=device-width, initial-scale=1',
            link: [
                { rel: 'icon', type: 'image/png', href: '/favicon.png' },
            ],
            meta: [{ name: 'darkreader-lock', content: '' }],
        },
    },

    robots: {
        blockAiBots: 'training',
    },

    css: ['~/assets/css/main.css'],

    icon: {
        collections: ['lucide', 'mdi', 'ph', 'simple-icons', 'vscode-icons', 'twemoji'],
        clientBundle: {
            scan: true,
        },
        serverBundle: 'local',
        provider: 'iconify',
    },

    image: {
        provider: 'none',
    },

    ui: {
        theme: {
            colors: [
                'primary',
                'secondary',
                'success',
                'info',
                'warning',
                'error',
                'neutral',
                // Custom colors
                'blueviolet',
            ],
        }
    },

    fonts: {
        families: [{ name: 'DM Sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], global: true }],
    },

    mdc: {
        highlight: {
            langs: [
                'bash',
                'c',
                'console',
                'csv',
                'dockerfile',
                'go',
                'html',
                'ini',
                'json',
                'proto',
                'php',
                'python',
                'shell',
                'sql',
                'xml',
                'yaml',
            ],
        },
    },

    colorMode: {
        disableTransition: true,
    },

    routeRules: {
        '/': { prerender: true },
        '/post/**': { redirect: '/blog/**' },
        '/discord': { redirect: 'https://discord.gg/zFYb3KHg24' },
        '/youtube': { redirect: 'https://youtube.com/@galexrt' },
    },

    devtools: {
        enabled: true,
    },

    typescript: {
        strict: false,
    },

    compatibilityDate: '2025-12-20',

    future: {
        compatibilityVersion: 4,
    },

    nitro: {
        preset: "github_pages",
        prerender: {
            routes: staticContentRoutes,
        },
    },
});
