import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';
import { uploadPhoto } from '../../lib/storage';
import { addPhoto } from '../../lib/firestore';

interface PhotoUploaderProps {
  eventId: string;
}

interface UploadItem {
  file: File;
  progress: number;
  status: 'uploading' | 'done' | 'error';
  preview: string;
}

export function PhotoUploader({ eventId }: PhotoUploaderProps) {
  const { user } = useAuth();
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      if (!user) return;

      const preview = URL.createObjectURL(file);
      const item: UploadItem = { file, progress: 0, status: 'uploading', preview };

      setUploads((prev) => [...prev, item]);

      try {
        const { storageUrl, storagePath } = await uploadPhoto(
          eventId,
          user.uid,
          file,
          (progress) => {
            setUploads((prev) =>
              prev.map((u) =>
                u.preview === preview ? { ...u, progress } : u
              )
            );
          }
        );

        await addPhoto(eventId, {
          uploaderUid: user.uid,
          uploaderName: user.displayName || user.email || 'Guest',
          storageUrl,
          storagePath,
          caption: '',
          uploadedAt: null as never,
        });

        setUploads((prev) =>
          prev.map((u) => (u.preview === preview ? { ...u, status: 'done', progress: 100 } : u))
        );

        // Clean up after a moment
        setTimeout(() => {
          setUploads((prev) => prev.filter((u) => u.preview !== preview));
          URL.revokeObjectURL(preview);
        }, 2000);
      } catch {
        setUploads((prev) =>
          prev.map((u) => (u.preview === preview ? { ...u, status: 'error' } : u))
        );
        toast.error('Failed to upload photo.');
      }
    },
    [eventId, user]
  );

  const onDrop = useCallback(
    (accepted: File[]) => {
      accepted.forEach(processFile);
    },
    [processFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: true,
  });

  const handleCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(processFile);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200',
          isDragActive
            ? 'border-rose-400 bg-rose-50'
            : 'border-gray-300 bg-gray-50 hover:border-rose-300 hover:bg-rose-50'
        )}
      >
        <input {...getInputProps()} />
        <div className="text-4xl mb-3">{isDragActive ? '📂' : '📸'}</div>
        <p className="font-semibold text-gray-700">
          {isDragActive ? 'Drop photos here...' : 'Drag & drop photos'}
        </p>
        <p className="text-sm text-gray-400 mt-1">or tap to browse from your library</p>
      </div>

      {/* Camera capture for mobile */}
      <button
        type="button"
        onClick={() => cameraInputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-2xl hover:border-rose-300 hover:text-rose-600 transition-all duration-200"
      >
        <span className="text-lg">📷</span> Take a Photo
      </button>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleCameraCapture}
      />

      {/* Upload progress items */}
      {uploads.length > 0 && (
        <div className="space-y-2">
          {uploads.map((u) => (
            <div key={u.preview} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
              <img src={u.preview} alt="" className="w-10 h-10 object-cover rounded-lg" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 truncate">{u.file.name}</p>
                <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                  <div
                    className={clsx(
                      'h-full rounded-full transition-all duration-300',
                      u.status === 'error' ? 'bg-red-400' : 'bg-gradient-to-r from-rose-400 to-purple-500'
                    )}
                    style={{ width: `${u.progress}%` }}
                  />
                </div>
              </div>
              <span className="text-lg">
                {u.status === 'uploading' && '⏳'}
                {u.status === 'done' && '✅'}
                {u.status === 'error' && '❌'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
