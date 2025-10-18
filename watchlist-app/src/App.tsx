import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search, Plus, Download, Upload, Settings, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface WatchlistItem {
  id: string;
  title: string;
  type: 'movie' | 'tv';
  year?: string;
  poster?: string;
  category: 'watching' | 'planning' | 'watched' | 'dropped';
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'movie' | 'tv'>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    title: '',
    type: 'movie' as 'movie' | 'tv',
    year: '',
    poster: '',
    category: 'planning' as 'watching' | 'planning' | 'watched' | 'dropped'
  });

  useEffect(() => {
    const saved = localStorage.getItem('watchlist-items');
    if (saved) {
      setItems(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('watchlist-items', JSON.stringify(items));
  }, [items]);

  const addItem = () => {
    if (!newItem.title) return;
    
    const item: WatchlistItem = {
      id: Date.now().toString(),
      title: newItem.title,
      type: newItem.type,
      year: newItem.year,
      poster: newItem.poster,
      category: newItem.category
    };
    
    setItems([...items, item]);
    setNewItem({
      title: '',
      type: 'movie',
      year: '',
      poster: '',
      category: 'planning'
    });
    setIsAddDialogOpen(false);
  };

  const deleteItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const moveItem = (id: string, newCategory: WatchlistItem['category']) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, category: newCategory } : item
    ));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(items, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'watchlist-export.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        setItems(imported);
      } catch (error) {
        alert('Invalid file format');
      }
    };
    reader.readAsText(file);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const getItemsByCategory = (category: WatchlistItem['category']) => {
    return filteredItems.filter(item => item.category === category);
  };

  const categories = [
    { id: 'watching', title: 'Currently Watching', color: 'bg-blue-500' },
    { id: 'planning', title: 'Planning to Watch', color: 'bg-purple-500' },
    { id: 'watched', title: 'Watched', color: 'bg-green-500' },
    { id: 'dropped', title: 'Dropped', color: 'bg-red-500' }
  ] as const;

  return (
    <div className="flex h-screen bg-slate-950 text-white">
      <div
        className={`${
          sidebarOpen ? 'w-80' : 'w-0'
        } transition-all duration-300 bg-slate-900 border-r border-slate-800 overflow-hidden flex flex-col`}
      >
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          <div>
            <h2 className="text-2xl font-bold mb-4">Watchlist Manager</h2>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-sm text-slate-400 mb-2 block">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search titles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-white"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm text-slate-400 mb-2 block">Add Item</Label>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Movie/Show
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-900 border-slate-800 text-white">
                  <DialogHeader>
                    <DialogTitle>Add New Item</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Title</Label>
                      <Input
                        value={newItem.title}
                        onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                        placeholder="Enter title..."
                      />
                    </div>
                    <div>
                      <Label>Type</Label>
                      <Select
                        value={newItem.type}
                        onValueChange={(value: 'movie' | 'tv') => setNewItem({ ...newItem, type: value })}
                      >
                        <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700 text-white">
                          <SelectItem value="movie">Movie</SelectItem>
                          <SelectItem value="tv">TV Show</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Year</Label>
                      <Input
                        value={newItem.year}
                        onChange={(e) => setNewItem({ ...newItem, year: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                        placeholder="2024"
                      />
                    </div>
                    <div>
                      <Label>Poster URL</Label>
                      <Textarea
                        value={newItem.poster}
                        onChange={(e) => setNewItem({ ...newItem, poster: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                        placeholder="https://..."
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label>Category</Label>
                      <Select
                        value={newItem.category}
                        onValueChange={(value: any) => setNewItem({ ...newItem, category: value })}
                      >
                        <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700 text-white">
                          <SelectItem value="watching">Currently Watching</SelectItem>
                          <SelectItem value="planning">Planning to Watch</SelectItem>
                          <SelectItem value="watched">Watched</SelectItem>
                          <SelectItem value="dropped">Dropped</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={addItem} className="w-full bg-blue-600 hover:bg-blue-700">
                      Add Item
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div>
              <Label className="text-sm text-slate-400 mb-2 block">Filter</Label>
              <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700 text-white">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="movie">Movies Only</SelectItem>
                  <SelectItem value="tv">TV Shows Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-slate-400 mb-2 block">Import/Export</Label>
              <Button onClick={exportData} variant="outline" className="w-full border-slate-700 hover:bg-slate-800">
                <Download className="mr-2 h-4 w-4" />
                Export Data
              </Button>
              <Button
                variant="outline"
                className="w-full border-slate-700 hover:bg-slate-800"
                onClick={() => document.getElementById('import-file')?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Import Data
              </Button>
              <input
                id="import-file"
                type="file"
                accept=".json"
                onChange={importData}
                className="hidden"
              />
            </div>

            <div>
              <Label className="text-sm text-slate-400 mb-2 block">Settings</Label>
              <Button variant="outline" className="w-full border-slate-700 hover:bg-slate-800">
                <Settings className="mr-2 h-4 w-4" />
                Preferences
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <Button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            variant="ghost"
            size="icon"
            className="hover:bg-slate-800"
          >
            {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </Button>
          <div className="text-sm text-slate-400">
            Total Items: {items.length}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-6 max-w-7xl mx-auto">
            {categories.map((category) => {
              const categoryItems = getItemsByCategory(category.id as WatchlistItem['category']);
              return (
                <Card key={category.id} className="bg-slate-900 border-slate-800 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-1 h-8 ${category.color} rounded-full`}></div>
                    <h3 className="text-xl font-semibold">{category.title}</h3>
                    <span className="ml-auto text-sm text-slate-400">
                      {categoryItems.length}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-3">
                    {categoryItems.map((item) => (
                      <div key={item.id} className="group relative">
                        <div className="aspect-[2/3] bg-slate-800 rounded-lg overflow-hidden">
                          {item.poster ? (
                            <img
                              src={item.poster}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-600">
                              <div className="text-center p-2">
                                <div className="text-xs font-medium break-words">
                                  {item.title}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-80 transition-all rounded-lg flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 gap-2">
                          <div className="text-xs font-medium text-center px-2 mb-2">
                            {item.title}
                            {item.year && <div className="text-slate-400">{item.year}</div>}
                          </div>
                          
                          <Select
                            value={item.category}
                            onValueChange={(value: any) => moveItem(item.id, value)}
                          >
                            <SelectTrigger className="w-32 h-8 text-xs bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700 text-white">
                              <SelectItem value="watching">Watching</SelectItem>
                              <SelectItem value="planning">Planning</SelectItem>
                              <SelectItem value="watched">Watched</SelectItem>
                              <SelectItem value="dropped">Dropped</SelectItem>
                            </SelectContent>
                          </Select>
                          
                          <Button
                            size="icon"
                            variant="destructive"
                            className="h-8 w-8"
                            onClick={() => deleteItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {categoryItems.length === 0 && (
                    <div className="text-center py-12 text-slate-500">
                      No items in this category
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
