import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Video, 
  VideoOff, 
  Play, 
  Pause, 
  Square, 
  Upload, 
  Download, 
  Trash2, 
  Eye, 
  Plus,
  Camera,
  FileVideo,
  Clock,
  Heart,
  MessageCircle,
  Crown,
  Lock
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface VideoWill {
  id: number;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration?: number;
  isTestimonial: boolean;
  isExplanatory: boolean;
  isActive: boolean;
  recordedAt: string;
  createdAt: string;
}

export default function VideoWills() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<VideoWill | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoType, setVideoType] = useState<"testimonial" | "explanatory">("testimonial");
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [requiresUpgrade, setRequiresUpgrade] = useState(false);

  const { data: videoWills = [], isLoading, error } = useQuery<VideoWill[]>({
    queryKey: ['/api/video-wills'],
    retry: (failureCount, error: any) => {
      // Don't retry on 403 (plan restriction)
      if (error?.message?.includes('403')) return false;
      return failureCount < 3;
    },
  });

  // Define resetForm before mutations since it's used in onSuccess
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setVideoType("testimonial");
    setRecordingTime(0);
    if (videoRef.current) {
      videoRef.current.src = "";
      videoRef.current.srcObject = null;
    }
  };

  // Define mutations BEFORE any early returns (React hooks rule)
  const createVideoWillMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/video-wills', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to save video will');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/video-wills'] });
      toast({
        title: "Success",
        description: "Video will has been saved successfully!",
      });
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save video will",
        variant: "destructive",
      });
    },
  });

  const deleteVideoWillMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/video-wills/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/video-wills'] });
      toast({
        title: "Success",
        description: "Video will has been deleted",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete video will",
        variant: "destructive",
      });
    },
  });

  // Check if the error is a plan restriction
  useEffect(() => {
    if (error) {
      const errorMessage = (error as any)?.message || '';
      if (errorMessage.includes('403') || errorMessage.includes('Family plan')) {
        setRequiresUpgrade(true);
      }
    }
  }, [error]);

  // Timer effect for recording - must be before any early returns
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording, isPaused]);

  // Show upgrade prompt for non-Family plan users
  if (requiresUpgrade || (error && !isLoading)) {
    return (
      <div className="p-6">
        <Card className="max-w-2xl mx-auto border-purple-200 bg-purple-50">
          <CardHeader className="text-center">
            <div className="mx-auto p-4 rounded-full bg-purple-100 mb-4 w-fit">
              <Lock className="h-12 w-12 text-purple-600" />
            </div>
            <CardTitle className="text-2xl">Video Wills - Family Plan Feature</CardTitle>
            <CardDescription className="text-lg mt-2">
              Video wills allow you to record personal messages for your loved ones. 
              This premium feature is exclusively available on the Family plan.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="bg-white rounded-lg p-6 border border-purple-200">
              <h3 className="font-semibold text-lg mb-4">What you get with Video Wills:</h3>
              <ul className="text-left space-y-2 text-gray-700">
                <li className="flex items-center"><Video className="h-4 w-4 text-purple-500 mr-2" />Record personal video messages</li>
                <li className="flex items-center"><Heart className="h-4 w-4 text-purple-500 mr-2" />Create testimonials for loved ones</li>
                <li className="flex items-center"><MessageCircle className="h-4 w-4 text-purple-500 mr-2" />Add explanatory videos to your will</li>
                <li className="flex items-center"><FileVideo className="h-4 w-4 text-purple-500 mr-2" />Secure storage and playback</li>
              </ul>
            </div>
            <Button 
              size="lg" 
              className="bg-purple-600 hover:bg-purple-700"
              onClick={() => setLocation('/subscription')}
              data-testid="button-upgrade-family"
            >
              <Crown className="mr-2 h-5 w-5" />
              Upgrade to Family Plan
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Get supported MIME type for video recording (iOS Safari needs mp4)
  const getSupportedMimeType = (): string => {
    const mimeTypes = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4;codecs=h264',
      'video/mp4',
    ];
    
    for (const mimeType of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        return mimeType;
      }
    }
    return ''; // Let browser choose default
  };

  const mimeTypeRef = useRef<string>('');

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }, 
        audio: true 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // Mute to prevent feedback
        videoRef.current.play();
      }

      // Detect supported MIME type
      const mimeType = getSupportedMimeType();
      mimeTypeRef.current = mimeType;
      
      const options: MediaRecorderOptions = {};
      if (mimeType) {
        options.mimeType = mimeType;
      }

      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Use the actual MIME type from the recorder
        const actualMimeType = mediaRecorder.mimeType || mimeTypeRef.current || 'video/mp4';
        const blob = new Blob(recordedChunksRef.current, { type: actualMimeType });
        const url = URL.createObjectURL(blob);
        
        if (videoRef.current) {
          videoRef.current.srcObject = null;
          videoRef.current.src = url;
          videoRef.current.muted = false;
        }
        
        // Stop all tracks to release camera/microphone
        stream.getTracks().forEach(track => track.stop());
      };

      // Request data every second for better iOS compatibility
      mediaRecorder.start(1000);
      setIsRecording(true);
      setRecordingTime(0);
      
    } catch (error: any) {
      console.error('Recording error:', error);
      toast({
        title: "Error",
        description: error.name === 'NotAllowedError' 
          ? "Camera access denied. Please allow camera access in your browser settings."
          : "Could not access camera and microphone. Please allow access and try again.",
        variant: "destructive",
      });
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const saveVideoWill = async () => {
    if (!videoRef.current?.src || !title.trim()) {
      toast({
        title: "Error",
        description: "Please provide a title and record a video",
        variant: "destructive",
      });
      return;
    }

    // Convert video blob to file
    const videoBlob = await fetch(videoRef.current.src).then(r => r.blob());
    
    // Determine file extension based on MIME type
    const mimeType = videoBlob.type || mimeTypeRef.current || 'video/mp4';
    const extension = mimeType.includes('webm') ? 'webm' : 'mp4';
    
    const formData = new FormData();
    formData.append('video', videoBlob, `${title.replace(/\s+/g, '_')}.${extension}`);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('isTestimonial', (videoType === 'testimonial').toString());
    formData.append('isExplanatory', (videoType === 'explanatory').toString());
    formData.append('duration', recordingTime.toString());
    
    createVideoWillMutation.mutate(formData);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Video Wills & Testimonials</h1>
          <p className="text-muted-foreground">
            Record personal video messages and explanatory content for your estate planning
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <FileVideo className="h-3 w-3" />
          {videoWills.length} Videos
        </Badge>
      </div>

      <Tabs defaultValue="record" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="record" className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Record New
          </TabsTrigger>
          <TabsTrigger value="library" className="flex items-center gap-2">
            <FileVideo className="h-4 w-4" />
            Video Library
          </TabsTrigger>
        </TabsList>

        <TabsContent value="record" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Video Recording Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="h-5 w-5" />
                  Video Recording
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    autoPlay
                    muted
                    playsInline
                  />
                  {!isRecording && !videoRef.current?.src && (
                    <div className="absolute inset-0 flex items-center justify-center text-white">
                      <div className="text-center">
                        <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p className="text-sm opacity-75">Camera preview will appear here</p>
                      </div>
                    </div>
                  )}
                  {isRecording && (
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-white text-sm font-medium">
                        {formatTime(recordingTime)}
                      </span>
                      {isPaused && (
                        <Badge variant="secondary" className="text-xs">PAUSED</Badge>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 justify-center">
                  {!isRecording ? (
                    <Button onClick={startRecording} size="lg" className="flex-1">
                      <Video className="h-4 w-4 mr-2" />
                      Start Recording
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={pauseRecording}
                        variant="outline"
                        size="lg"
                        className="flex-1"
                      >
                        {isPaused ? (
                          <>
                            <Play className="h-4 w-4 mr-2" />
                            Resume
                          </>
                        ) : (
                          <>
                            <Pause className="h-4 w-4 mr-2" />
                            Pause
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={stopRecording}
                        variant="destructive"
                        size="lg"
                        className="flex-1"
                      >
                        <Square className="h-4 w-4 mr-2" />
                        Stop
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Video Details Form */}
            <Card>
              <CardHeader>
                <CardTitle>Video Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter video title..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the purpose of this video..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Video Type</Label>
                  <Select value={videoType} onValueChange={(value) => setVideoType(value as "testimonial" | "explanatory")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="testimonial">
                        <div className="flex items-center gap-2">
                          <Heart className="h-4 w-4" />
                          Personal Testimonial
                        </div>
                      </SelectItem>
                      <SelectItem value="explanatory">
                        <div className="flex items-center gap-2">
                          <MessageCircle className="h-4 w-4" />
                          Explanatory Content
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {recordingTime > 0 && (
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span>Duration:</span>
                      <span className="font-medium">{formatTime(recordingTime)}</span>
                    </div>
                  </div>
                )}

                <Button
                  onClick={saveVideoWill}
                  disabled={!title.trim() || !videoRef.current?.src || createVideoWillMutation.isPending}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {createVideoWillMutation.isPending ? "Saving..." : "Save Video Will"}
                </Button>

                <Button
                  onClick={resetForm}
                  variant="outline"
                  className="w-full"
                >
                  Clear & Reset
                </Button>
              </CardContent>
            </Card>
          </div>

          <Alert>
            <Camera className="h-4 w-4" />
            <AlertDescription>
              <strong>Recording Tips:</strong> Find a quiet, well-lit space. Speak clearly and look directly at the camera. 
              Consider preparing talking points beforehand. You can pause and resume recording as needed.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="library" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Your Video Library</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Loading video library...</div>
              ) : videoWills.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileVideo className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No video wills recorded yet.</p>
                  <p className="text-sm">Start by recording your first video testimonial or explanation.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Recorded</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {videoWills.map((video) => (
                      <TableRow key={video.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{video.title}</p>
                            {video.description && (
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {video.description}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={video.isTestimonial ? "default" : "secondary"}>
                            {video.isTestimonial ? (
                              <>
                                <Heart className="h-3 w-3 mr-1" />
                                Testimonial
                              </>
                            ) : (
                              <>
                                <MessageCircle className="h-3 w-3 mr-1" />
                                Explanatory
                              </>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {video.duration ? formatTime(video.duration) : 'Unknown'}
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(video.recordedAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedVideo(video)}
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteVideoWillMutation.mutate(video.id)}
                              disabled={deleteVideoWillMutation.isPending}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Video Player Modal would go here */}
      {selectedVideo && (
        <Card className="fixed inset-4 z-50 bg-background border shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{selectedVideo.title}</CardTitle>
              <Button variant="ghost" onClick={() => setSelectedVideo(null)}>
                ×
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <video
              src={selectedVideo.videoUrl}
              controls
              playsInline
              className="w-full h-96 bg-black rounded"
            />
            {selectedVideo.description && (
              <p className="mt-4 text-muted-foreground">{selectedVideo.description}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}