import { useState, useEffect } from "react";
import { useAuth, API } from "../App";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { MessageSquare, Plus, ExternalLink, Trash2, Search } from "lucide-react";

const ClassGroupsPage = () => {
  const { user, token } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    link: "",
    description: "",
    section: "",
  });

  const fetchGroups = async () => {
    try {
      const res = await axios.get(`${API}/class-groups`);
      setGroups(res.data);
    } catch (err) {
      toast.error("Failed to fetch groups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/class-groups`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Group added successfully");
      setDialogOpen(false);
      setFormData({ name: "", link: "", description: "", section: "" });
      fetchGroups();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to add group");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await axios.delete(`${API}/class-groups/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Group removed");
      fetchGroups();
    } catch (err) {
      toast.error("Failed to remove group");
    }
  };

  const filteredGroups = groups.filter(g =>
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.section.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPlatformIcon = (link) => {
    if (link.includes('whatsapp')) return '💬';
    if (link.includes('telegram')) return '📱';
    if (link.includes('discord')) return '🎮';
    return '👥';
  };

  return (
    <div className="space-y-6 animate-fade-in" data-testid="class-groups-page">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Class Groups</h1>
          <p className="text-muted-foreground">Join your section's group chats</p>
        </div>
        
        {user?.role === "admin" && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1FC166] hover:bg-[#169C50]" data-testid="add-group-btn">
                <Plus className="w-4 h-4 mr-2" />
                Add Group
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Class Group</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Group Name</Label>
                  <Input
                    data-testid="group-name-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., CSE Section A WhatsApp"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Section</Label>
                  <Input
                    data-testid="group-section-input"
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    placeholder="e.g., CSE-A"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Group Link</Label>
                  <Input
                    data-testid="group-link-input"
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    placeholder="https://chat.whatsapp.com/..."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    data-testid="group-description-input"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                  />
                </div>
                <Button type="submit" className="w-full bg-[#1FC166] hover:bg-[#169C50]" data-testid="submit-group">
                  Add Group
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-testid="search-groups"
          placeholder="Search groups..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-muted rounded w-3/4 mb-4" />
                <div className="h-16 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredGroups.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No groups found</h3>
            <p className="text-muted-foreground">Add class groups to display here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {filteredGroups.map(group => (
            <Card key={group.id} className="card-hover group" data-testid={`group-card-${group.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{getPlatformIcon(group.link)}</span>
                    <div>
                      <h3 className="font-semibold">{group.name}</h3>
                      <Badge variant="secondary">{group.section}</Badge>
                    </div>
                  </div>
                  {user?.role === "admin" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                      onClick={() => handleDelete(group.id)}
                      data-testid={`delete-group-${group.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                {group.description && (
                  <p className="text-sm text-muted-foreground mb-4">{group.description}</p>
                )}
                <a
                  href={group.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#1FC166] hover:underline font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  Join Group
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClassGroupsPage;
