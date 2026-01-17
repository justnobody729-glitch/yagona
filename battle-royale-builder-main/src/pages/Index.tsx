import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
      <div className="text-center space-y-8 p-8 max-w-4xl">
        <div className="space-y-4">
          <h1 className="text-7xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
            BATTLE ARENA
          </h1>
          <p className="text-2xl text-muted-foreground">
            Jang maydonida omon qoling va g'olib bo'ling!
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 text-left">
          <div className="bg-background/50 backdrop-blur-sm p-6 rounded-lg border border-border">
            <div className="text-4xl mb-2">🎯</div>
            <h3 className="text-xl font-bold mb-2">Aniq Nishonga Olish</h3>
            <p className="text-muted-foreground">Sichqoncha bilan nishonga oling va dushmanlarni mag'lub eting</p>
          </div>
          
          <div className="bg-background/50 backdrop-blur-sm p-6 rounded-lg border border-border">
            <div className="text-4xl mb-2">⚡</div>
            <h3 className="text-xl font-bold mb-2">Tez Harakatlar</h3>
            <p className="text-muted-foreground">WASD tugmalari yordamida tez harakatlaning</p>
          </div>
          
          <div className="bg-background/50 backdrop-blur-sm p-6 rounded-lg border border-border">
            <div className="text-4xl mb-2">🏆</div>
            <h3 className="text-xl font-bold mb-2">Yuqori Ballar</h3>
            <p className="text-muted-foreground">Ko'proq dushmanlarni mag'lub etib yuqori ball to'plang</p>
          </div>
        </div>

        <Button 
          onClick={() => navigate('/game')} 
          size="lg" 
          className="text-2xl px-12 py-8 hover:scale-105 transition-transform"
        >
          O'yinni Boshlash
        </Button>

        <div className="bg-background/30 backdrop-blur-sm p-6 rounded-lg border border-border/50 space-y-3">
          <h3 className="text-xl font-bold">Qanday O'ynash Kerak:</h3>
          <div className="grid md:grid-cols-2 gap-4 text-left">
            <div>
              <p className="font-semibold text-primary">🎮 Harakat:</p>
              <p className="text-muted-foreground">W, A, S, D yoki o'q tugmalari</p>
            </div>
            <div>
              <p className="font-semibold text-primary">🔫 Otish:</p>
              <p className="text-muted-foreground">Sichqonchaning chap tugmasi</p>
            </div>
            <div>
              <p className="font-semibold text-primary">🎯 Nishonga Olish:</p>
              <p className="text-muted-foreground">Sichqonchani harakatlantiring</p>
            </div>
            <div>
              <p className="font-semibold text-primary">🎯 Maqsad:</p>
              <p className="text-muted-foreground">Barcha dushmanlarni mag'lub eting!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
