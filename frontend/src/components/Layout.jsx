import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../App";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { ScrollArea } from "./ui/scroll-area";
import {
  GraduationCap,
  LayoutDashboard,
  FileText,
  HelpCircle,
  Video,
  Users,
  MessageSquare,
  Briefcase,
  ArrowLeftRight,
  Share2,
  PenTool,
  Shield,
  Menu,
  X,
  LogOut,
  Crown,
  ChevronDown,
  BookOpen,
} from "lucide-react";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/notes", label: "Notes", icon: FileText },
  { path: "/pyqs", label: "PYQs", icon: BookOpen },
  { path: "/videos", label: "Videos", icon: Video },
  { path: "/helpdesk", label: "Helpdesk", icon: HelpCircle, live: true },
  { divider: true, label: "More Tools" },
  { path: "/faculty", label: "Faculty Contacts", icon: Users },
  { path: "/class-groups", label: "Class Groups", icon: MessageSquare },
  { path: "/blogs", label: "Blogs", icon: PenTool },
  { path: "/section-swap", label: "Section Swap", icon: ArrowLeftRight },
  { path: "/placement", label: "Placement", icon: Briefcase },
  { path: "/social-links", label: "Social Links", icon: Share2 },
];

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Menu Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar bg-card border-r border-border ${sidebarOpen ? 'open' : ''}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1FC166] flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-lg">KIIT Portal</span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-4">
            <nav className="space-y-1 pb-4">
              {navItems.map((item, idx) => {
                if (item.divider) {
                  return (
                    <div key={idx} className="pt-4 pb-2">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3">
                        {item.label}
                      </span>
                    </div>
                  );
                }

                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    data-testid={`nav-${item.path.slice(1)}`}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "bg-[#1FC166] text-white"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                    {item.live && (
                      <span className="ml-auto flex items-center gap-1.5">
                        <span className="live-indicator w-2 h-2 bg-[#1FC166] rounded-full" />
                        <span className="text-xs">Live</span>
                      </span>
                    )}
                  </Link>
                );
              })}

              {/* Admin Link */}
              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  data-testid="nav-admin"
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    location.pathname === "/admin"
                      ? "bg-[#1FC166] text-white"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Shield className="w-5 h-5" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </nav>
          </ScrollArea>

          {/* User Section */}
          <div className="p-4 border-t border-border">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-3 h-auto py-3" data-testid="user-menu">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-[#1FC166] text-white font-semibold">
                      {user?.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{user?.name}</span>
                      {user?.is_premium && (
                        <Crown className="w-4 h-4 text-yellow-500" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{user?.email}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem className="flex items-center gap-2">
                  <Badge variant={user?.is_premium ? "default" : "secondary"} className={user?.is_premium ? "premium-badge" : ""}>
                    {user?.is_premium ? "Premium" : "Free Plan"}
                  </Badge>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive" data-testid="logout-btn">
                  <LogOut className="w-4 h-4 mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="flex items-center justify-between h-16 px-6">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              data-testid="mobile-menu-btn"
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div className="flex items-center gap-4 ml-auto">
              {!user?.is_premium && (
                <Button 
                  variant="outline" 
                  className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
                  data-testid="get-premium-btn"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Get Premium
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
