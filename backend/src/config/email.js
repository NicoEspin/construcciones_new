/**
 * Configuración de Email
 * 
 * En desarrollo: solo muestra en consola
 * En producción: envía emails reales usando Resend
 */

import { Resend } from 'resend';

const isDevelopment = process.env.NODE_ENV !== 'production';
const resendApiKey = process.env.RESEND_API_KEY;
// Frontend URL - ahora usa subdominio (sistema.murosnegocios.com) en lugar de subpath
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

let resend = null;

// Inicializar Resend solo en producción y si hay API key
if (!isDevelopment && resendApiKey) {
  try {
    resend = new Resend(resendApiKey);
  } catch (error) {
    console.error('Error al inicializar Resend:', error);
  }
}

/**
 * Enviar email de invitación profesional
 */
export async function sendInvitationEmail(email, invitationToken, nombreInvitado, nombreAdmin) {
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  // Ya no usamos basePath porque ahora usamos subdominio (sistema.murosnegocios.com)
  const invitationUrl = `${frontendBaseUrl}/register?token=${invitationToken}`;

  if (isDevelopment) {
    console.log('\n📧 [DEV] ============================================');
    console.log('📧 [DEV] Email de Invitación');
    console.log('📧 [DEV] ============================================');
    console.log(`📧 [DEV] Para: ${email}`);
    console.log(`📧 [DEV] Nombre: ${nombreInvitado}`);
    console.log(`📧 [DEV] Invitado por: ${nombreAdmin}`);
    console.log(`📧 [DEV] Link: ${invitationUrl}`);
    console.log(`📧 [DEV] Token: ${invitationToken}`);
    console.log('📧 [DEV] ============================================\n');
    return { success: true, dev: true };
  }

  if (!resend) {
    console.error('❌ Resend no está configurado. Verifica RESEND_API_KEY en variables de entorno.');
    return { success: false, error: 'Email service no configurado' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: 'MUROS <noreply@murosnegocios.com>',
      to: email,
      subject: `Invitación a MUROS - Sistema de Gestión`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background-color: #ffffff;
              border-radius: 8px;
              padding: 40px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #FF6B35;
            }
            .logo {
              color: #FF6B35;
              font-size: 28px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .subtitle {
              color: #666;
              font-size: 14px;
            }
            .content {
              margin: 30px 0;
            }
            .greeting {
              font-size: 18px;
              color: #333;
              margin-bottom: 20px;
            }
            .message {
              color: #555;
              margin-bottom: 20px;
              line-height: 1.8;
            }
            .button-container {
              text-align: center;
              margin: 30px 0;
            }
            .button {
              display: inline-block;
              padding: 14px 32px;
              background-color: #FF6B35;
              color: #ffffff !important;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              font-size: 16px;
              transition: background-color 0.3s;
            }
            .button:hover {
              background-color: #e55a2b;
            }
            .link-fallback {
              margin-top: 20px;
              padding: 15px;
              background-color: #f8f9fa;
          border-radius: 4px;
              font-size: 12px;
              color: #666;
              word-break: break-all;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e0e0e0;
              text-align: center;
              font-size: 12px;
              color: #999;
            }
            .info-box {
              background-color: #fff5f0;
              border-left: 4px solid #FF6B35;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .info-box p {
              margin: 5px 0;
              color: #555;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">MUROS</div>
              <div class="subtitle">Construcción y Negocios</div>
            </div>
            
            <div class="content">
              <div class="greeting">¡Hola ${nombreInvitado}!</div>
              
              <div class="message">
                <p>Has sido invitado por <strong>${nombreAdmin}</strong> a unirte al sistema de gestión de MUROS Construcción y Negocios.</p>
                
                <p>Este sistema te permitirá gestionar gastos, obras y reportes de manera eficiente.</p>
              </div>
              
              <div class="info-box">
                <p><strong>📋 Próximos pasos:</strong></p>
                <p>1. Haz clic en el botón de abajo para crear tu cuenta</p>
                <p>2. Completa tu información de registro</p>
                <p>3. Establece tu contraseña</p>
                <p>4. ¡Comienza a usar el sistema!</p>
              </div>
              
              <div class="button-container">
                <a href="${invitationUrl}" class="button">Crear mi cuenta</a>
              </div>
              
              <div class="link-fallback">
                <p><strong>Si el botón no funciona, copia y pega este enlace en tu navegador:</strong></p>
                <p>${invitationUrl}</p>
              </div>
              
              <div class="message" style="margin-top: 30px; font-size: 13px; color: #999;">
                <p><strong>⏰ Importante:</strong> Este enlace expirará en 7 días. Si no creas tu cuenta antes de esa fecha, deberás solicitar una nueva invitación.</p>
                <p>Si no solicitaste esta invitación, puedes ignorar este email de forma segura.</p>
              </div>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MUROS Construcción y Negocios</p>
              <p>Este es un email automático, por favor no respondas a este mensaje.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Error al enviar email de invitación con Resend:', error);
      return { success: false, error: error.message };
    }

    console.log('Email de invitación enviado a:', email);
    return { success: true, data };
  } catch (error) {
    console.error('Error inesperado al enviar email de invitación:', error);
    return { success: false, error: error.message };
  }
}

export async function sendPasswordResetEmail(email, resetToken) {
  const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

  // En desarrollo, solo mostrar en consola
  if (isDevelopment) {
    console.log('🔗 [DEV] Link de recuperación:', resetUrl);
    console.log('📧 [DEV] Token generado para:', email);
    return { success: true, dev: true };
  }

  // En producción, enviar email real
  if (!resend) {
    console.error('❌ Resend no está configurado. Verifica RESEND_API_KEY en variables de entorno.');
    return { success: false, error: 'Email service no configurado' };
  }

  try {
      const { data, error } = await resend.emails.send({
      from: 'MUROS <noreply@murosnegocios.com>', // Debe estar verificado en Resend
      to: email,
      subject: 'Recuperación de Contraseña - MUROS',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #FF6B35;">MUROS Construcción y Negocios</h2>
          <p>Hola,</p>
          <p>Recibimos una solicitud para recuperar tu contraseña. Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
          <p style="margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #FF6B35; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Recuperar Contraseña
            </a>
          </p>
          <p>Este enlace expirará en 1 hora.</p>
          <p>Si no solicitaste este cambio, ignora este email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">
            MUROS Construcción y Negocios - Sistema de Control de Gastos
          </p>
        </div>
      `,
    });

    if (error) {
      console.error('Error al enviar email:', error);
      return { success: false, error: error.message };
    }

    console.log('✅ Email de recuperación enviado a:', email);
    return { success: true, data };

  } catch (error) {
    console.error('Error al enviar email:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Enviar email de confirmación de cambio de email
 */
export async function sendEmailChangeConfirmationEmail(email, newEmail, confirmationToken) {
  const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const confirmationUrl = `${frontendBaseUrl}/profile/confirm-email?token=${confirmationToken}`;

  if (isDevelopment) {
    console.log('\n📧 [DEV] ============================================');
    console.log('📧 [DEV] Email de Confirmación de Cambio de Email');
    console.log('📧 [DEV] ============================================');
    console.log(`📧 [DEV] Para: ${email}`);
    console.log(`📧 [DEV] Nuevo email: ${newEmail}`);
    console.log(`📧 [DEV] Link: ${confirmationUrl}`);
    console.log(`📧 [DEV] Token: ${confirmationToken}`);
    console.log('📧 [DEV] ============================================\n');
    return { success: true, dev: true };
  }

  if (!resend) {
    console.error('❌ Resend no está configurado. Verifica RESEND_API_KEY en variables de entorno.');
    return { success: false, error: 'Email service no configurado' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: 'MUROS <noreply@murosnegocios.com>',
      to: newEmail,
      subject: 'Confirma tu nuevo email - MUROS',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background-color: #ffffff;
              border-radius: 8px;
              padding: 40px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #FF6B35;
            }
            .logo {
              color: #FF6B35;
              font-size: 28px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .content {
              margin: 30px 0;
            }
            .greeting {
              font-size: 18px;
              color: #333;
              margin-bottom: 20px;
            }
            .message {
              color: #555;
              margin-bottom: 20px;
              line-height: 1.8;
            }
            .button-container {
              text-align: center;
              margin: 30px 0;
            }
            .button {
              display: inline-block;
              padding: 14px 32px;
              background-color: #FF6B35;
              color: #ffffff !important;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              font-size: 16px;
            }
            .info-box {
              background-color: #fff5f0;
              border-left: 4px solid #FF6B35;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e0e0e0;
              text-align: center;
              font-size: 12px;
              color: #999;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">MUROS</div>
              <div class="subtitle">Construcción y Negocios</div>
            </div>
            
            <div class="content">
              <div class="greeting">¡Hola!</div>
              
              <div class="message">
                <p>Has solicitado cambiar tu email de <strong>${email}</strong> a <strong>${newEmail}</strong>.</p>
                <p>Para completar el cambio, por favor confirma haciendo clic en el botón de abajo.</p>
              </div>
              
              <div class="info-box">
                <p><strong>⚠️ Importante:</strong></p>
                <p>Si no solicitaste este cambio, ignora este email y tu email actual permanecerá sin cambios.</p>
              </div>
              
              <div class="button-container">
                <a href="${confirmationUrl}" class="button">Confirmar Cambio de Email</a>
              </div>
              
              <div class="message" style="margin-top: 30px; font-size: 13px; color: #999;">
                <p><strong>⏰ Este enlace expirará en 24 horas.</strong></p>
              </div>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} MUROS Construcción y Negocios</p>
              <p>Este es un email automático, por favor no respondas a este mensaje.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Error al enviar email de confirmación:', error);
      return { success: false, error: error.message };
    }

    console.log('Email de confirmación de cambio de email enviado a:', newEmail);
    return { success: true, data };
  } catch (error) {
    console.error('Error inesperado al enviar email de confirmación:', error);
    return { success: false, error: error.message };
  }
}
