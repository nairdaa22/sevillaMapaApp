const RASA_URL =
  'https://ominous-spork-pjvgw54g4xrhrvx-5005.app.github.dev/webhooks/rest/webhook';

export const sendMessageToRasa = async (message: string): Promise<string[]> => {
  try {
    const res = await fetch(RASA_URL, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        sender: 'mobile-user',
        message,
      }),
    });

    const data = await res.json();

    return data.map((msg: any) => msg.text);
  } catch (error) {
    console.error('Error conectando con Rasa:', error);
    return ['Error conectando con Rasa'];
  }
};
