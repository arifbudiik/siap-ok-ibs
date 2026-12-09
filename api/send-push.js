// Vercel Serverless Function untuk mengirim Push Notification FCM HTTP v1
// Menggunakan modul bawaan Node.js (crypto & fetch) sehingga tidak perlu instal paket tambahan.

import crypto from 'crypto';

const base64Url = (input) =>
  Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

const loadServiceAccount = () => {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    return {
      projectId: parsed.project_id,
      clientEmail: parsed.client_email,
      privateKey: String(parsed.private_key || '').replace(/\\n/g, '\n'),
    };
  }
  return {
    projectId: process.env.FIREBASE_PROJECT_ID || 'siap-ok-ibs',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    privateKey: String(process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  };
};

const getGoogleAccessToken = async (clientEmail, privateKey) => {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: clientEmail,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const signature = signer
    .sign(privateKey, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const jwt = `${header}.${claim}.${signature}`;
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`OAuth token error: ${errText}`);
  }
  const tokenData = await tokenRes.json();
  return tokenData.access_token;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { projectId, clientEmail, privateKey } = loadServiceAccount();
    if (!clientEmail || !privateKey) {
      return res.status(500).json({
        error: 'FIREBASE_SERVICE_ACCOUNT_JSON belum dikonfigurasi di Environment Variables Vercel',
      });
    }

    const {
      tokens = [],
      priority = 'Elektif',
      patientName = '',
      originUnit = '',
      diagnosis = '',
      surgeon = '',
      procedure = '',
      opId = '',
    } = req.body || {};

    const uniqueTokens = [...new Set(tokens.filter((t) => typeof t === 'string' && t.length > 20))];
    if (uniqueTokens.length === 0) {
      return res.status(200).json({ sent: 0, failed: 0, invalidTokens: [] });
    }

    const accessToken = await getGoogleAccessToken(clientEmail, privateKey);
    const isCito = priority === 'Cito';
    const title = isCito
      ? `🚨 CITO BARU · ${originUnit || 'Ruangan'}`
      : `🔔 Daftar Operasi Baru · ${originUnit || 'Ruangan'}`;
    const body = `Ruang: ${originUnit || '-'} | Pasien: ${patientName || 'Pasien baru'} | Dx: ${diagnosis || '-'} | Dr. Bedah: ${surgeon || '-'}`;

    const invalidTokens = [];
    let sent = 0;
    let failed = 0;

    await Promise.all(
      uniqueTokens.map(async (token) => {
        const fcmRes = await fetch(
          `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: {
                token,
                data: {
                  title,
                  body,
                  priority: String(priority),
                  patientName: String(patientName),
                  originUnit: String(originUnit),
                  diagnosis: String(diagnosis),
                  surgeon: String(surgeon),
                  procedure: String(procedure),
                  opId: String(opId || Date.now()),
                },
                webpush: {
                  headers: {
                    Urgency: 'high',
                    TTL: '86400',
                  },
                  fcm_options: {
                    link: '/',
                  },
                },
              },
            }),
          }
        );

        if (fcmRes.ok) {
          sent += 1;
        } else {
          failed += 1;
          const errJson = await fcmRes.json().catch(() => ({}));
          const errCode = errJson?.error?.details?.[0]?.errorCode || errJson?.error?.status || '';
          if (errCode === 'UNREGISTERED' || errCode === 'INVALID_ARGUMENT' || fcmRes.status === 404) {
            invalidTokens.push(token);
          }
        }
      })
    );

    return res.status(200).json({ sent, failed, invalidTokens });
  } catch (err) {
    console.error('send-push error:', err);
    return res.status(500).json({ error: err?.message || 'Gagal mengirim push notification' });
  }
}
