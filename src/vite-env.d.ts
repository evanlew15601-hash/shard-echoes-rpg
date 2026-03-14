/// <reference types="vite/client" />

declare module '*.ink' {
  const compiledStoryJson: string;
  export default compiledStoryJson;
}
