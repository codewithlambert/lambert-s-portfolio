const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined;

export async function submitForm(data: Record<string, string>): Promise<boolean> {
  if (!WEB3FORMS_ACCESS_KEY) {
    console.error(
      "Missing VITE_WEB3FORMS_ACCESS_KEY — get a free key at https://web3forms.com and add it to your .env.local / Vercel project env vars."
    );
    return false;
  }

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ access_key: WEB3FORMS_ACCESS_KEY, ...data }),
    });
    const result = await res.json();
    return Boolean(result.success);
  } catch (err) {
    console.error("Form submission failed:", err);
    return false;
  }
}
