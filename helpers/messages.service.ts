import { api } from './axios';
import { buildQuery } from './crud.service';
import { unwrapData } from './envelope';
import { MessageEndpointEnum } from '@/enum/message.enum';
import type { MessageTeamEnum } from '@/enum/message.enum';
import type { IMessage, ISendMessageDto } from '@/interfaces';

export const messagesService = {
  conversationsUrl: () => MessageEndpointEnum.CONVERSATIONS,
  unreadUrl: () => MessageEndpointEnum.UNREAD,
  contactUrl: (userId: string) => `${MessageEndpointEnum.CONTACTS}/${userId}`,
  contactsUrl: (search = '') => `${MessageEndpointEnum.CONTACTS}${buildQuery({ search })}`,
  threadUrl: (userId: string, page = 1) => `${MessageEndpointEnum.WITH}/${userId}${buildQuery({ page, limit: 50 })}`,

  teamsUrl: () => MessageEndpointEnum.TEAMS,
  teamThreadUrl: (team: MessageTeamEnum, page = 1) =>
    `${MessageEndpointEnum.TEAMS}/${team}${buildQuery({ page, limit: 50 })}`,

  send: async (dto: ISendMessageDto) => unwrapData<IMessage>((await api.post(MessageEndpointEnum.BASE, dto)).data),

  markRead: async (userId: string) => {
    await api.post(`${MessageEndpointEnum.WITH}/${userId}/read`);
  },

  markTeamRead: async (team: MessageTeamEnum) => {
    await api.post(`${MessageEndpointEnum.TEAMS}/${team}/read`);
  },
};
