import {
  Atom,
  Braces,
  Code2,
  Container,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  Globe,
  Laptop,
  Layers,
  Lightbulb,
  Route,
  Server,
  Sparkles,
  Terminal,
  Webhook,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Atom,
  Braces,
  Code2,
  Container,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  Globe,
  Laptop,
  Layers,
  Lightbulb,
  Route,
  Server,
  Sparkles,
  Terminal,
  Webhook,
  Zap,
};

export function DynamicIcon({ name, size = 24, strokeWidth = 1.8, className = '' }) {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} />;
}

export function ReactLogo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="5.5" fill="#38BDF8" />
      <ellipse cx="32" cy="32" rx="24" ry="9.5" stroke="#38BDF8" strokeWidth="2.8" />
      <ellipse
        cx="32"
        cy="32"
        rx="24"
        ry="9.5"
        stroke="#38BDF8"
        strokeWidth="2.8"
        transform="rotate(60 32 32)"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="24"
        ry="9.5"
        stroke="#38BDF8"
        strokeWidth="2.8"
        transform="rotate(120 32 32)"
      />
    </svg>
  );
}

export function NodeLogo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M32 6L55 19.3V45.7L32 59L9 45.7V19.3L32 6Z"
        fill="#68A063"
        fillOpacity="0.16"
        stroke="#539E43"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <text
        x="32"
        y="38"
        textAnchor="middle"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="17"
        fontWeight="800"
        fill="#43853D"
      >
        JS
      </text>
    </svg>
  );
}

export function PythonLogo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M31.6 10C22.4 10 23 14 23 14V20H32.2V22H18.4C18.4 22 12 21.3 12 31C12 40.7 17.6 40.2 17.6 40.2H21.2V35C21.2 35 21 29.4 26.8 29.4H36C36 29.4 41.2 29.5 41.2 24.4V15.4C41.2 15.4 42 10 31.6 10ZM26.6 13.8C27.6 13.8 28.4 14.6 28.4 15.6C28.4 16.6 27.6 17.4 26.6 17.4C25.6 17.4 24.8 16.6 24.8 15.6C24.8 14.6 25.6 13.8 26.6 13.8Z"
        fill="#3776AB"
      />
      <path
        d="M32.4 54C41.6 54 41 50 41 50V44H31.8V42H45.6C45.6 42 52 42.7 52 33C52 23.3 46.4 23.8 46.4 23.8H42.8V29C42.8 29 43 34.6 37.2 34.6H28C28 34.6 22.8 34.5 22.8 39.6V48.6C22.8 48.6 22 54 32.4 54ZM37.4 50.2C36.4 50.2 35.6 49.4 35.6 48.4C35.6 47.4 36.4 46.6 37.4 46.6C38.4 46.6 39.2 47.4 39.2 48.4C39.2 49.4 38.4 50.2 37.4 50.2Z"
        fill="#FFD43B"
      />
    </svg>
  );
}

export function MySqlLogo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <ellipse cx="32" cy="18" rx="18" ry="7.5" stroke="#00758F" strokeWidth="2.8" fill="#00758F" fillOpacity="0.1" />
      <path d="M14 18V32C14 36.1 22.1 39.5 32 39.5C41.9 39.5 50 36.1 50 32V18" stroke="#00758F" strokeWidth="2.8" />
      <path d="M14 32V46C14 50.1 22.1 53.5 32 53.5C41.9 53.5 50 50.1 50 46V32" stroke="#F29111" strokeWidth="2.8" />
    </svg>
  );
}

export function GitHubIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export function LinkedInIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}
