import type { MessageInstance } from 'antd/es/message/interface';

export let messageApi: MessageInstance | null = null;

export function setMessageApi(api: MessageInstance | null): void {
  messageApi = api;
}
