const origin = "https://noahrijkaard.com";

const catalog = {
  linkset: [
    {
      anchor: `${origin}/api/spotify`,
      "service-desc": [
        { href: `${origin}/openapi.json`, type: "application/vnd.oai.openapi+json" },
      ],
      "service-doc": [
        {
          href: "https://github.com/OriginalByteMe/OriginalByteMe/tree/main/noah-portfolio#readme",
          type: "text/html",
        },
      ],
    },
  ],
};

export function GET() {
  return new Response(JSON.stringify(catalog), {
    headers: {
      "Content-Type": 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
      Link: `<${origin}/.well-known/api-catalog>; rel="api-catalog"`,
    },
  });
}
