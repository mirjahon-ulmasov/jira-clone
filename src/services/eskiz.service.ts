import axios from 'axios';

let cashedToken: string | null = null;
let tokenExpiresAt = 0;

async function getEskizToken() {
    if (cashedToken && Date.now() < tokenExpiresAt) {
        return cashedToken;
    }

    const res = await axios.post('https://notify.eskiz.uz/api/auth/login', {
        email: process.env.ESKIZ_EMAIL,
        password: process.env.ESKIZ_PASSWORD,
    });

    cashedToken = res.data.data.token;
    tokenExpiresAt = Date.now() + 60 * 60 * 1000; // 1h

    return cashedToken;
}

export async function sendSMS(phone: string, message: string) {
    const token = await getEskizToken();

    await axios.post(
        'https://notify.eskiz.uz/api/message/sms/send',
        {
            mobile_phone: phone,
            message,
            from: '4546',
        },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );
}
