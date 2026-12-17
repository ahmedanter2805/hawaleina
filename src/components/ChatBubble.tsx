import { ChatMessage } from '../types';
import { formatClockTime } from '../utils/format';

export function ChatBubble({
  message,
  isMine,
}: {
  message: ChatMessage;
  isMine: boolean;
}) {
  return (
    <div className={`flex mb-2.5 ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[78%] px-4 py-2.5 rounded-2xl shadow-sm ${
          isMine
            ? 'bg-[#8B5E3C] text-white rounded-br-sm'
            : 'bg-[#EFE2CC] text-[#2E2118] border border-[#E3D3BC] rounded-bl-sm'
        }`}
      >
        <div className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
          {message.text}
        </div>
        <div
          className={`text-[11px] mt-1 text-right ${
            isMine ? 'text-[#FAF5EA]/80' : 'text-[#6B5B4B]'
          }`}
        >
          {formatClockTime(message.createdAt)}
        </div>
      </div>
    </div>
  );
}
