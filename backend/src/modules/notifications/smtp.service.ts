import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
import { validatePayloadEncryptionKey } from './sensitive-payload.crypto';

export interface SmtpMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

@Injectable()
export class SmtpService {
  private readonly transporter: Transporter | null;
  readonly enabled: boolean;
  readonly passwordResetEnabled: boolean;
  readonly enquiryEnabled: boolean;
  readonly mailFrom: string;
  readonly enquiryRecipient: string;

  constructor(private readonly config: ConfigService) {
    this.passwordResetEnabled =
      this.config.get<boolean>('PASSWORD_RESET_DELIVERY_ENABLED') === true;
    this.enquiryEnabled =
      this.config.get<boolean>('ENQUIRY_NOTIFICATION_DELIVERY_ENABLED') === true;
    this.enabled = this.passwordResetEnabled || this.enquiryEnabled;
    this.mailFrom = this.config.get<string>('MAIL_FROM') ?? '';
    this.enquiryRecipient =
      this.config.get<string>('ENQUIRY_NOTIFICATION_EMAIL') ?? '';
    if (!this.enabled) {
      this.transporter = null;
      return;
    }
    this.validateConfiguration();
    const port = this.config.get<number>('SMTP_PORT') ?? 587;
    const secure = port === 465 || this.config.get<boolean>('SMTP_SECURE') === true;
    const user = this.config.get<string>('SMTP_USER') ?? '';
    const password = this.config.get<string>('SMTP_PASSWORD') ?? '';
    this.transporter = nodemailer.createTransport({
      host: this.config.getOrThrow<string>('SMTP_HOST'),
      port,
      secure,
      requireTLS: !secure,
      auth: user ? { user, pass: password } : undefined,
      tls: { rejectUnauthorized: true },
      connectionTimeout: this.config.get<number>('SMTP_CONNECTION_TIMEOUT_MS') ?? 10_000,
      greetingTimeout: this.config.get<number>('SMTP_GREETING_TIMEOUT_MS') ?? 10_000,
      socketTimeout: this.config.get<number>('SMTP_SOCKET_TIMEOUT_MS') ?? 20_000,
    });
  }

  private validateConfiguration(): void {
    const host = this.config.get<string>('SMTP_HOST');
    const mailFrom = this.config.get<string>('MAIL_FROM');
    const port = this.config.get<number>('SMTP_PORT') ?? 587;
    const user = this.config.get<string>('SMTP_USER') ?? '';
    const password = this.config.get<string>('SMTP_PASSWORD') ?? '';
    if (!host || !mailFrom || ![25, 465, 587, 2525].includes(port)) {
      throw new Error('SMTP delivery requires a host, sender, and supported port.');
    }
    if (Boolean(user) !== Boolean(password)) {
      throw new Error('SMTP_USER and SMTP_PASSWORD must be configured together.');
    }
    if (this.passwordResetEnabled) {
      validatePayloadEncryptionKey(
        this.config.get<string>('RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY'),
      );
    }
  }

  async send(message: SmtpMessage): Promise<void> {
    if (!this.enabled || !this.transporter) {
      throw new Error('SMTP delivery is disabled.');
    }
    await this.transporter.sendMail({
      from: this.mailFrom,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      replyTo: message.replyTo,
    });
  }

  async verify(): Promise<void> {
    if (this.enabled) {
      await this.transporter?.verify();
    }
  }
}
