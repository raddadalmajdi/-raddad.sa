import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
    build: {
        outDir: 'js-built',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                app: resolve(__dirname, 'src/app.js'),
                login: resolve(__dirname, 'src/login.js'),
                client: resolve(__dirname, 'src/client.js'),
                admin: resolve(__dirname, 'src/admin.js'),
                adminContracts: resolve(__dirname, 'src/adminContracts.js'),
                adminDemoLinks: resolve(__dirname, 'src/adminDemoLinks.js'),
                demoExpiryGate: resolve(__dirname, 'src/demoExpiryGate.js'),
                demoView: resolve(__dirname, 'src/demoView.js'),
                navAuth: resolve(__dirname, 'src/navAuth.js'),
                pay: resolve(__dirname, 'src/pay.js'),
                payLinkCheckout: resolve(__dirname, 'src/payLinkCheckout.js'),
                payRequest: resolve(__dirname, 'src/payRequest.js'),
                paySuccess: resolve(__dirname, 'src/paySuccess.js'),
                assistant: resolve(__dirname, 'src/assistant.js'),
            },
            output: {
                entryFileNames: '[name].bundle.js',
                chunkFileNames: 'chunks/[name]-[hash].js',
                format: 'es',
            },
        },
    },
});
