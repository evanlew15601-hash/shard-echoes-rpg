import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
					glow: 'hsl(var(--primary-glow))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			backgroundImage: {
				'gradient-mystical': 'var(--gradient-mystical)',
				'gradient-ember': 'var(--gradient-ember)',
				'gradient-shadow': 'var(--gradient-shadow)',
				'gradient-golden': 'var(--gradient-golden)'
			},
			boxShadow: {
				'mystical': 'var(--shadow-mystical)',
				'ember': 'var(--shadow-ember)',
				'deep': 'var(--shadow-deep)'
			},
			fontFamily: {
				'pixel': ['Courier New', 'monospace'],
				'fantasy': ['Cinzel', 'serif'],
				'decorative': ['Cinzel Decorative', 'cursive'],
				'prose': ['Crimson Text', 'serif'],
				'ancient': ['Uncial Antiqua', 'cursive']
			},
			textShadow: {
				'glow': '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor',
				'mystical': '0 0 5px hsl(270 80% 65%), 0 0 10px hsl(270 80% 65%), 0 0 15px hsl(270 80% 65%)',
				'ember': '0 0 5px hsl(25 85% 55%), 0 0 10px hsl(25 85% 55%), 0 0 15px hsl(25 85% 55%)'
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				// Gentle background drift for atmospheric layers (2D only)
				'float': {
					'0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
					'25%': { transform: 'translateY(-6px) translateX(3px)' },
					'50%': { transform: 'translateY(-3px) translateX(-3px)' },
					'75%': { transform: 'translateY(-9px) translateX(2px)' }
				},
				'glow-pulse': {
					'0%, 100%': { boxShadow: 'var(--glow-mystical)' },
					'50%': { boxShadow: '0 0 40px hsl(270 80% 65% / 0.8), 0 0 60px hsl(270 80% 65% / 0.4)' }
				},
				'ember-flicker': {
					'0%, 100%': { opacity: '1', transform: 'scale(1)' },
					'50%': { opacity: '0.8', transform: 'scale(1.03)' }
				},
				// Standard cinematic fade used for scene/UI entry
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(10px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				// Horizontal slide for subtle HUD and panel movement
				'slide-in-right': {
					'0%': { transform: 'translateX(100%)', opacity: '0' },
					'100%': { transform: 'translateX(0)', opacity: '1' }
				},
				// Vertical slide for dialogue/choice entry
				'slide-in-up': {
					'0%': { transform: 'translateY(12px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' }
				},
				// Subtle hero pulses for titles and key UI
				'mystical-pulse': {
					'0%, 100%': { 
						boxShadow: '0 0 20px hsl(270 80% 65% / 0.4)',
						transform: 'scale(1)'
					},
					'50%': { 
						boxShadow: '0 0 34px hsl(270 80% 65% / 0.7), 0 0 52px hsl(270 80% 65% / 0.3)',
						transform: 'scale(1.02)'
					}
				},
				'shimmering-text': {
					'0%': { backgroundPosition: '-200% center' },
					'100%': { backgroundPosition: '200% center' }
				},
				'floating-orb': {
					'0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
					'25%': { transform: 'translateY(-12px) translateX(6px)' },
					'50%': { transform: 'translateY(-6px) translateX(-6px)' },
					'75%': { transform: 'translateY(-18px) translateX(3px)' }
				},
				'wind-sway': {
					'0%, 100%': { transform: 'rotate(0deg)' },
					'25%': { transform: 'rotate(1.5deg)' },
					'75%': { transform: 'rotate(-1.5deg)' }
				},
				'text-glow': {
					'0%, 100%': { textShadow: '0 0 5px currentColor' },
					'50%': { textShadow: '0 0 20px currentColor, 0 0 30px currentColor' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				// Slower background float for a calmer, AAA feel
				'float': 'float 40s ease-in-out infinite',
				'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
				'ember-flicker': 'ember-flicker 2.4s ease-in-out infinite',
				// Semantic cinematic helpers
				'fade-in': 'fade-in 0.35s ease-out',
				'slide-in': 'slide-in-right 0.35s ease-out',
				'cinematic-fade': 'fade-in 0.4s ease-out forwards',
				'cinematic-slide-up': 'slide-in-up 0.4s ease-out forwards',
				'cinematic-pulse': 'mystical-pulse 1.4s ease-in-out infinite',
				'mystical-pulse': 'mystical-pulse 4s ease-in-out infinite',
				'shimmer': 'shimmering-text 3s ease-in-out infinite',
				'float-orb': 'floating-orb 45s ease-in-out infinite',
				'wind-sway': 'wind-sway 10s ease-in-out infinite',
				'text-glow': 'text-glow 2s ease-in-out infinite'
			}
		}
	},
	plugins: [tailwindcssAnimate],
} satisfies Config;
