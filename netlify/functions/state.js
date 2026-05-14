const { getStore } = require('@netlify/blobs');

const STORE_NAME = 'sim-card-system';
const STATE_KEY = 'state.json';

function createStore() {
  const siteID = process.env.NETLIFY_BLOBS_SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN;

  if (siteID && token) {
    return getStore(STORE_NAME, { siteID, token });
  }

  return getStore(STORE_NAME);
}

function defaultState() {
  return {
    seq: 1,
    companies: [],
  };
}

function validateState(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return '状态数据必须是对象';
  }
  if (typeof payload.seq !== 'number' || !Number.isFinite(payload.seq) || payload.seq < 1) {
    return 'seq 必须是大于等于 1 的数字';
  }
  if (!Array.isArray(payload.companies)) {
    return 'companies 必须是数组';
  }
  return '';
}

function formatStoreError(error, fallbackMessage) {
  const message = error && error.message ? String(error.message) : fallbackMessage;
  const isMissingBlobsConfig =
    message.includes('MissingBlobsEnvironmentError') ||
    message.includes('environment has not been configured to use Netlify Blobs');

  if (isMissingBlobsConfig) {
    return `${fallbackMessage}：Netlify Blobs 未配置。请在站点环境变量中设置 NETLIFY_BLOBS_SITE_ID 和 NETLIFY_BLOBS_TOKEN，并重新部署。`;
  }

  return message || fallbackMessage;
}

exports.handler = async (event) => {
  let store;
  try {
    store = createStore();
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        ok: false,
        error: formatStoreError(error, '初始化云端存储失败'),
      }),
    };
  }

  if (event.httpMethod === 'GET') {
    try {
      const existing = await store.get(STATE_KEY, { type: 'json' });
      return {
        statusCode: 200,
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          ok: true,
          state: existing || defaultState(),
        }),
      };
    } catch (error) {
      return {
        statusCode: 500,
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          ok: false,
          error: formatStoreError(error, '读取云端数据失败'),
        }),
      };
    }
  }

  if (event.httpMethod === 'POST') {
    try {
      const payload = JSON.parse(event.body || '{}');
      const validationError = validateState(payload);
      if (validationError) {
        return {
          statusCode: 400,
          headers: { 'content-type': 'application/json; charset=utf-8' },
          body: JSON.stringify({
            ok: false,
            error: validationError,
          }),
        };
      }

      await store.setJSON(STATE_KEY, payload);
      return {
        statusCode: 200,
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ ok: true }),
      };
    } catch (error) {
      return {
        statusCode: 500,
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          ok: false,
          error: formatStoreError(error, '保存云端数据失败'),
        }),
      };
    }
  }

  return {
    statusCode: 405,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      allow: 'GET, POST',
    },
    body: JSON.stringify({
      ok: false,
      error: 'Method Not Allowed',
    }),
  };
};
