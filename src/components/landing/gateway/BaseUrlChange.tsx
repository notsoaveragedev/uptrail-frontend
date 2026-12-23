export function BaseUrlChange() {
  return (
    <pre className="m-0 overflow-x-auto rounded-lg border border-line bg-white px-4 py-3 font-mono text-xs leading-5">
      <code>
        <span className="block text-subtle">client = Anthropic(</span>
        <span className="block text-up">{'+ base_url="https://gateway.uptrail.dev"'}</span>
        <span className="block text-subtle">)</span>
      </code>
    </pre>
  );
}
