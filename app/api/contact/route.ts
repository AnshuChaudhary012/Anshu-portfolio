import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const website = typeof body.website === "string" ? body.website : "";

    // Silently accept bot submissions that fill the hidden field.
    if (website) return NextResponse.json({ ok: true });
    if (name.length < 2 || name.length > 80 || !emailPattern.test(email) || email.length > 254 || message.length < 10 || message.length > 4000) {
      return NextResponse.json({ error: "Please enter a valid name, email, and message (at least 10 characters)." }, { status: 400 });
    }

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, CONTACT_TO } = process.env;
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !SMTP_FROM || !CONTACT_TO) {
      return NextResponse.json({ error: "Email is not configured yet. Please email me directly instead." }, { status: 503 });
    }
    const port = Number(SMTP_PORT);
    if (!Number.isFinite(port)) return NextResponse.json({ error: "Email service configuration is invalid." }, { status: 503 });

    const transporter = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
    await transporter.sendMail({ from: SMTP_FROM, to: CONTACT_TO, replyTo: email, subject: `Portfolio message from ${name}`, text: `From: ${name} <${email}>\n\n${message}` });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json({ error: "Sorry, your message could not be sent. Please try again later." }, { status: 500 });
  }
}
