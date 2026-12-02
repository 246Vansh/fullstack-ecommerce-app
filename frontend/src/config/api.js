export const API_CONFIG = {

    baseURL: import.meta.env.VITE_API_URL,

    // 60 s: a sleeping Render free instance can take close to a minute to
    // answer its first request. Requests are never retried on timeout.
    timeout: 60000,

    withCredentials: true,

};
