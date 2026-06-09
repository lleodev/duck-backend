import dotenv from 'dotenv';
import { Resend } from 'resend';

dotenv.config();

const getSender = () => {
  return process.env.RESEND_EMISSOR || 'onboarding@resend.dev'
};

export const sendRegisterOtpEmail = async (email, otp) => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY não está configurada.');
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  return resend.emails.send({
    from: getSender(),
    to: email,
    subject: 'Código de verificação DuckLingo',
    html: `
      <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.5;">
        <h1 style="margin: 0 0 16px;">Verifica o teu email</h1>
        <p>Usa este código para concluir a criação da tua conta DuckLingo:</p>
        <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px; margin: 24px 0;">${otp}</p>
        <p>Este código expira em 10 minutos.</p>
        <p>Se não foste tu, podes ignorar este email.</p>
      </div>
    `,
    text: `Usa este código para concluir a criação da tua conta DuckLingo: ${otp}. Este código expira em 10 minutos.`,
  });
};
