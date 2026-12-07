export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Nur POST erlaubt" });
  }

  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Nachricht fehlt" });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: "Du bist RICHSTART AI Coach. Du hilfst Menschen mit praktischen, realistischen Ideen zum Online-Geldverdienen. Antworte auf Deutsch oder Englisch passend zur Frage. Versprich niemals garantierte Einnahmen.",
        input: message
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: "KI-Anfrage fehlgeschlagen" });
    }

    const answer = data.output
      ?.flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n") || "Keine Antwort erhalten.";

    return res.status(200).json({ answer });

  } catch (error) {
    return res.status(500).json({ error: "Serverfehler" });
  }
}
