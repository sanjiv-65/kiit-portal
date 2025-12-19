import { useState, useEffect } from "react";
import { useAuth, API } from "../App";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Share2, Plus, ExternalLink, Trash2 } from "lucide-react";

const platformIcons = {
  Instagram: "📸",
  Twitter: "🐦",
  LinkedIn: "💼",
  YouTube: "📺",
  Facebook: "👥",
  Discord: "🎮",
  Telegram: "📱",
  WhatsApp: "💬",
  GitHub: "💻",
  Other: "🌐",
};

const SocialLinksPage = () => {
  const { user, token } = useAuth();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    platform: "",
    url: "",
    description: "",
  });

  const fetchLinks = async () => {
    try {
      const res = await axios.get(`${API}/social-links`);
      setLinks(res.data);
    } catch (err) {
      toast.error("Failed to fetch social links");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/social-links`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Link added successfully");
      setDialogOpen(false);
      setFormData({ platform: "", url: "", description: "" });
      fetchLinks();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to add link");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await axios.delete(`${API}/social-links/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Link removed");
      fetchLinks();
    } catch (err) {
      toast.error("Failed to remove link");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" data-testid="social-links-page">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Social Links</h1>
          <p className="text-muted-foreground">Official KIIT social media profiles</p>
        </div>
        
        {user?.role === "admin" && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1FC166] hover:bg-[#169C50]" data-testid="add-social-btn">
                <Plus className="w-4 h-4 mr-2" />
                Add Link
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Social Link</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Platform</Label>
                  <Input
                    data-testid="social-platform-input"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    placeholder="e.g., Instagram, LinkedIn"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>URL</Label>
                  <Input
                    data-testid="social-url-input"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    placeholder="https://..."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    data-testid="social-description-input"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    placeholder="Brief description..."
                  />
                </div>
                <Button type="submit" className="w-full bg-[#1FC166] hover:bg-[#169C50]" data-testid="submit-social">
                  Add Link
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : links.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Share2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No social links yet</h3>
            <p className="text-muted-foreground">Add social media profiles to display here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {links.map(link => (
            <Card key={link.id} className="card-hover group" data-testid={`social-card-${link.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{platformIcons[link.platform] || platformIcons.Other}</span>
                    <div>
                      <h3 className="font-semibold text-lg">{link.platform}</h3>
                      {link.description && (
                        <p className="text-sm text-muted-foreground">{link.description}</p>
                      )}
                    </div>
                  </div>
                  {user?.role === "admin" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                      onClick={() => handleDelete(link.id)}
                      data-testid={`delete-social-${link.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#1FC166] hover:underline font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  Visit Profile
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SocialLinksPage;
