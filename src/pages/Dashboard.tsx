import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '@/context/StudentContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { LogOut, BookOpen, Video, FileText, Presentation, Music, ChevronRight } from 'lucide-react';
import { ContentItem } from '@/types/student';
import { formatContentLabel } from '@/lib/utils';

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

const Dashboard = () => {
  const { profile, data, selection, updateSelection, logout } = useStudent();
  const navigate = useNavigate();
  const exam = selection.exam;

  useEffect(() => {
    if (!profile || !data) {
      navigate('/');
    }
  }, [profile, data, navigate]);

  const items = useMemo(() => data?.items ?? [], [data]);

  const languages = useMemo(() => unique(items.map((i) => i.language)), [items]);
  const subjects = useMemo(
    () => unique(items.filter((i) => i.language === selection.language).map((i) => i.subject)),
    [items, selection.language]
  );
  const grades = useMemo(
    () =>
      unique(
        items
          .filter((i) => i.language === selection.language && i.subject === selection.subject)
          .map((i) => i.grade)
      ),
    [items, selection.language, selection.subject]
  );
  const exams = useMemo(
    () =>
      unique(
        items
          .filter(
            (i) =>
              i.language === selection.language &&
              i.subject === selection.subject &&
              i.grade === selection.grade
          )
          .map((i) => i.exam)
      ),
    [items, selection.language, selection.subject, selection.grade]
  );
  const examItems = useMemo(
    () =>
      items.filter(
        (i) =>
          i.language === selection.language &&
          i.subject === selection.subject &&
          i.grade === selection.grade &&
          i.exam === exam
      ),
    [items, selection, exam]
  );

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleItemClick = (item: ContentItem) => {
    updateSelection({ itemId: item.id });
    navigate('/viewer');
  };

  if (!profile || !data) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold">
                Welcome, {profile.name || profile.id}
              </h1>
              <p className="text-xs text-muted-foreground">
                ID: {profile.id} | Roll: {profile.rollNo}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Filters */}
        <Card className="shadow-lg border-2">
          <CardHeader>
            <CardTitle>Select Your Content</CardTitle>
            <CardDescription>
              Choose language, subject, and grade to view exams
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            {/* Language */}
            <div>
              <label className="text-sm font-medium">Language</label>
              <Select
                value={selection.language}
                onValueChange={(v) =>
                  updateSelection({ language: v, subject: '', grade: '', exam: '', itemId: '' })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Subject */}
            <div>
              <label className="text-sm font-medium">Subject</label>
              <Select
                value={selection.subject}
                disabled={!selection.language}
                onValueChange={(v) =>
                  updateSelection({ subject: v, grade: '', exam: '', itemId: '' })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Grade */}
            <div>
              <label className="text-sm font-medium">Grade</label>
              <Select
                value={selection.grade}
                disabled={!selection.subject}
                onValueChange={(v) =>
                  updateSelection({ grade: v, exam: '', itemId: '' })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Exams */}
        {exams.length > 0 && (
          <Card className="shadow-lg border-2">
            <CardHeader>
              <CardTitle>Exams</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {exams.map((e) => (
                <Button
                  key={e}
                  variant={exam === e ? 'default' : 'outline'}
                  onClick={() => updateSelection({ exam: e, itemId: '' })}
                  className="justify-between"
                >
                  {e}
                  <Badge variant="secondary">
                    {items.filter(
                      (i) =>
                        i.language === selection.language &&
                        i.subject === selection.subject &&
                        i.grade === selection.grade &&
                        i.exam === e
                    ).length}
                  </Badge>
                </Button>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Content items */}
        {exam && examItems.length > 0 && (
          <Card className="shadow-lg border-2 border-primary/20">
            <CardHeader>
              <CardTitle>{exam}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              {examItems.map((item) => (
                <Button
                  key={item.id}
                  variant="outline"
                  onClick={() => handleItemClick(item)}
                  className="justify-start"
                >
                  {item.type === 'youtube' ? (
                    <Video className="w-4 h-4 mr-2 text-red-600" />
                  ) : item.type === 'slides' ? (
                    <Presentation className="w-4 h-4 mr-2 text-amber-600" />
                  ) : item.type === 'audio' || item.type === 'mp3' ? (
                    <Music className="w-4 h-4 mr-2 text-purple-600" />
                  ) : (
                    <FileText className="w-4 h-4 mr-2 text-blue-600" />
                  )}
                  {formatContentLabel(item.year)}
                  <span className="ml-auto flex items-center gap-2">
                    <Badge variant="secondary">{item.type}</Badge>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </span>
                </Button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
