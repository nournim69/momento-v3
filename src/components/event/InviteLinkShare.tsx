import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../ui/Button';

interface InviteLinkShareProps {
  inviteCode: string;
}

export function InviteLinkShare({ inviteCode }: InviteLinkShareProps) {
  const [copied, setCopied] = useState(false);
  const inviteUrl = `${window.location.origin}/event/${inviteCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link. Please copy it manually.');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join my celebration!',
          text: 'You\'re invited! Use this link to join the event.',
          url: inviteUrl,
        });
      } catch {
        // User cancelled or share failed — no need to show an error
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
        <span className="text-lg">🔗</span>
        <span className="flex-1 text-sm text-gray-700 font-mono truncate">{inviteUrl}</span>
      </div>
      <div className="flex gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          className="flex-1"
        >
          {copied ? '✅ Copied!' : '📋 Copy Link'}
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={handleShare}
          className="flex-1"
        >
          📤 Share
        </Button>
      </div>
    </div>
  );
}
