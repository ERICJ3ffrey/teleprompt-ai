/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./app/**/*.{js,jsx,ts,tsx}",
        "./components/**/*.{js,jsx,ts,tsx}"
    ],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            colors: {
                primary: '#6366f1',
                secondary: '#22d3ee',
                dark: {
                    DEFAULT: '#0f0f1a',
                    100: '#1a1a2e',
                    200: '#16213e',
                }
            }
        },
    },
    plugins: [],
}
