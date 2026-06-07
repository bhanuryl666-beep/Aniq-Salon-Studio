type WhatsAppSendResult =
  | { sent: true; messageId?: string }
  | { sent: false; reason: "not_configured" | "invalid_phone" | "api_error" };

const graphVersion = process.env.WHATSAPP_GRAPH_VERSION ?? "v23.0";

export async function sendWhatsAppText(
  rawPhone: string,
  message: string,
): Promise<WhatsAppSendResult> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = normalizeWhatsAppPhone(rawPhone);

  if (!to) {
    return { sent: false, reason: "invalid_phone" };
  }

  if (!accessToken || !phoneNumberId) {
    return { sent: false, reason: "not_configured" };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${graphVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to,
          type: "text",
          text: {
            preview_url: false,
            body: message,
          },
        }),
      },
    );

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("WhatsApp message failed", payload);
      return { sent: false, reason: "api_error" };
    }

    return {
      sent: true,
      messageId: payload?.messages?.[0]?.id,
    };
  } catch (error) {
    console.error("WhatsApp message failed", error);
    return { sent: false, reason: "api_error" };
  }
}

function normalizeWhatsAppPhone(rawPhone: string) {
  const digits = rawPhone.replace(/\D/g, "");

  if (digits.length === 10) {
    return `91${digits}`;
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }

  if (digits.length >= 11 && digits.length <= 15) {
    return digits;
  }

  return "";
}
