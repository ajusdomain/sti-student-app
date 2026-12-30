import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '@/context/StudentContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle2, ExternalLink, Loader2, Music } from 'lucide-react';
import { ContentItem } from '@/types/student';
import { formatContentLabel } from '@/lib/utils';
import { toast } from 'sonner';

const Viewer = () => {
  const { profile, data, selection, updateSelection } = useStudent();
  const navigate = useNavigate();
  const [item, setItem] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile || !data) {
      navigate('/');
      return;
    }

    if (!selection.itemId) {
      navigate('/dashboard');
      return;
    }

    const found = data.items.find((i) => i.id === selection.itemId);

    if (!found) {
      toast.error('Content not found');
      navigate('/dashboard');
      return;
    }

    setItem(found);
    setLoading(false);
  }, [profile, data, selection, navigate]);

  const handleMarkDone = () => {
    toast.success('Content marked as complete!');
    navigate('/dashboard');
  };

  const handleBack = () => {
    updateSelection({ itemId: '' });
    navigate('/dashboard');
  };

  const getYouTubeEmbedUrl = (url: string): string => {
    // Extract video ID from various YouTube URL formats
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = match && match[2].length === 11 ? match[2] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  // viewerng is the current-generation Drive viewer (also used by Gmail on
  // mobile). Unlike the legacy docs.google.com/gview embed, it renders fine
  // on phones: iframe navigations are allowed and Google's servers fetch the
  // file, so no third-party cookies or CORS are needed.
  const getPdfViewerUrl = (url: string): string => {
    const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
    const idMatch = url.match(/drive\.google\.com\/.*[?&]id=([\w-]+)/);
    const driveId = fileMatch?.[1] ?? idMatch?.[1];
    const pdfUrl = driveId
      ? `https://drive.google.com/uc?id=${driveId}&export=download`
      : url;
    return `https://drive.google.com/viewerng/viewer?embedded=true&url=${encodeURIComponent(pdfUrl)}`;
  };

  const getAudioUrl = (url: string): string => {
    const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
    const idMatch = url.match(/drive\.google\.com\/.*[?&]id=([\w-]+)/);
    const driveId = fileMatch?.[1] ?? idMatch?.[1];
    return driveId ? `https://drive.google.com/uc?id=${driveId}&export=download` : url;
  };

  const extractSlideId = (url: string): string => {
    try {
      const match = url.match(/presentation\/d\/([^\/]+)/);
      return match ? match[1] : '';
    } catch {
      return '';
    }
  };

  const getSlidesEmbedUrl = (url: string): string => {
    const slideId = extractSlideId(url);
    return `https://docs.google.com/presentation/d/${slideId}/embed?start=false&loop=false&delayms=3000`;
  };

  const isAudio = item?.type === 'audio' || item?.type === 'mp3';

  if (loading || !item) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-slate-200 hover:text-white hover:bg-slate-800"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            <h1 className="text-sm md:text-base font-semibold text-white truncate flex-1 text-center">
              {formatContentLabel(item.year)} — {item.exam}
            </h1>

            {(item.type === 'pdf' || isAudio) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
                className="text-slate-200 hover:text-white hover:bg-slate-800"
              >
                <ExternalLink className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Open</span>
              </Button>
            )}

            <Button
              variant="default"
              size="sm"
              onClick={handleMarkDone}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Mark Done</span>
              <span className="sm:hidden">Done</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 container mx-auto p-4">
        <div className="w-full h-full bg-slate-900 rounded-lg overflow-hidden shadow-2xl border border-slate-800">
          {item.type === 'youtube' ? (
            <iframe
              src={getYouTubeEmbedUrl(item.url)}
              title={formatContentLabel(item.year)}
              className="w-full h-full min-h-[400px] md:min-h-[600px]"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : item.type === 'slides' ? (
            <iframe
              src={getSlidesEmbedUrl(item.url)}
              title={formatContentLabel(item.year)}
              className="w-full h-full min-h-[400px] md:min-h-[600px]"
            />
          ) : item.type === 'pdf' ? (
            <iframe
              src={getPdfViewerUrl(item.url)}
              title={formatContentLabel(item.year)}
              className="w-full h-full min-h-[400px] md:min-h-[600px]"
            />
          ) : isAudio ? (
            <div className="w-full h-full min-h-[400px] md:min-h-[600px] flex flex-col items-center justify-center gap-6 p-6">
              <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center">
                <Music className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-slate-300 text-sm text-center">
                {formatContentLabel(item.year)} — {item.exam}
              </p>
              <audio
                controls
                src={getAudioUrl(item.url)}
                className="w-full max-w-lg"
                preload="metadata"
              />
            </div>
          ) : (
            <div className="w-full h-full min-h-[400px] md:min-h-[600px] flex items-center justify-center text-slate-400">
              Unsupported content type: {item.type}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Viewer;
