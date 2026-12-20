// Logs AI and search crawlers, which never run the JavaScript analytics.
// No IP address is read or stored. Output: Netlify > Logs > Edge Functions.
const BOTS = /GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User|CCBot|Bytespider|Amazonbot|meta-externalagent|Applebot|Googlebot|bingbot/i;

export default async (request) => {
  const match = (request.headers.get('user-agent') ?? '').match(BOTS);
  if (match) console.log(JSON.stringify({ bot: match[0], path: new URL(request.url).pathname }));
  // Returning nothing lets the request continue to the static page
};

export const config = {
  path: '/*',
  excludedPath: ['/images/*', '/_astro/*', '/admin/*'],
};
