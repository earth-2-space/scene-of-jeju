"use client";

import { unreadTalkCountAction } from "@/app/admin/inbox/actions";
import { useBadgeCount } from "@/lib/use-badge-count";
import { TALK_UNREAD_EVENT } from "./types";

/** 왼쪽 메뉴 "문의함" 뱃지: 안 읽은 톡톡 대화 수. 1분마다 다시 읽어요. */
export const useTalkUnread = () => useBadgeCount(unreadTalkCountAction, TALK_UNREAD_EVENT, 60_000);
