import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class SupabaseOtpService {
  private readonly client: SupabaseClient;

  constructor(configService: ConfigService) {
    const url = configService.get<string>('app.supabase.url');
    const anonKey = configService.get<string>('app.supabase.anonKey');
    const otpRedirectUrl = configService.get<string>('app.supabase.otpRedirectUrl');
    if (!url || !anonKey) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are required for OTP email');
    }
    this.client = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    this.otpRedirectUrl = otpRedirectUrl;
  }

  private readonly otpRedirectUrl: string | undefined;

  async send(email: string): Promise<void> {
    const { error } = await this.client.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: this.otpRedirectUrl,
      },
    });
    if (error) {
      throw this.otpException('OTP_SEND_FAILED', 'Impossible d’envoyer le code e-mail.');
    }
  }

  async verify(email: string, token: string): Promise<void> {
    const { data, error } = await this.client.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error || data.user?.email !== email) {
      throw this.otpException('OTP_INVALID', 'Code e-mail invalide ou expiré.');
    }
  }

  async verifyAccessToken(accessToken: string): Promise<{ email: string }> {
    const { data, error } = await this.client.auth.getUser(accessToken);
    if (error || !data.user?.email) {
      throw this.otpException('OTP_INVALID', 'Jeton Supabase invalide ou expiré.');
    }
    return { email: data.user.email };
  }

  private otpException(code: string, detail: string): Rfc9457Exception {
    return new Rfc9457Exception({
      type: 'https://api.tiloo.app/errors/otp',
      title: 'OTP verification failed',
      status: 400,
      detail,
      code,
    });
  }
}
