import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Github, Settings, ExternalLink, CheckCircle, XCircle, Loader2, Info } from 'lucide-react';
import { dataManager } from '../utils/dataManager';
import { useToast } from '../hooks/use-toast';

const GitHubSetup = ({ onConfigured, storageStatus }) => {
  const [config, setConfig] = useState({
    owner: '',
    repo: '',
    token: ''
  });
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSetupGitHub = async () => {
    if (!config.owner || !config.repo || !config.token) {
      toast({
        title: "Error",
        description: "Please fill in all GitHub configuration fields.",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsConfiguring(true);
      await dataManager.configureGitHub(config.owner, config.repo, config.token);
      
      toast({
        title: "Success",
        description: "GitHub storage configured successfully! Your data will now be saved permanently.",
        variant: "default"
      });
      
      setShowDialog(false);
      onConfigured();
    } catch (error) {
      console.error('GitHub setup error:', error);
      toast({
        title: "Configuration Failed",
        description: error.message || "Please check your repository name and token permissions.",
        variant: "destructive"
      });
    } finally {
      setIsConfiguring(false);
    }
  };

  const handleDisconnect = () => {
    dataManager.disconnectGitHub();
    toast({
      title: "Disconnected",
      description: "GitHub storage disconnected. Using local storage only.",
      variant: "default"
    });
    onConfigured();
  };

  return (
    <div className="mb-6">
      {storageStatus.usingGitHub ? (
        <Alert className="border-emerald-200 bg-emerald-50">
          <CheckCircle className="h-4 w-4 text-emerald-600" />
          <AlertDescription className="text-emerald-800">
            <strong>GitHub Storage Active:</strong> Your data is permanently saved to{' '}
            <code className="px-1 py-0.5 bg-emerald-100 rounded text-xs">
              {storageStatus.owner}/{storageStatus.repo}
            </code>
            {' '}and will persist even if browser data is cleared.
            <Button 
              variant="link" 
              size="sm" 
              onClick={handleDisconnect}
              className="h-auto p-0 ml-2 text-emerald-700 hover:text-emerald-800"
            >
              Disconnect
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-amber-200 bg-amber-50">
          <Info className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            <strong>Local Storage Only:</strong> Data will be lost if browser history is cleared.{' '}
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
              <DialogTrigger asChild>
                <Button variant="link" size="sm" className="h-auto p-0 ml-1 text-amber-700 hover:text-amber-800">
                  Set up GitHub storage for permanent data
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white border-gray-300 max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center text-gray-900">
                    <Github className="w-5 h-5 mr-2" />
                    Set Up GitHub Storage (FREE)
                  </DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6">
                  <Alert className="border-blue-200 bg-blue-50">
                    <Info className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800">
                      <strong>Why GitHub Storage?</strong>
                      <ul className="mt-2 space-y-1 text-sm">
                        <li>• ✅ <strong>100% Free</strong> - No paid services required</li>
                        <li>• ✅ <strong>Permanent</strong> - Survives browser data clearing</li>
                        <li>• ✅ <strong>Automatic Backup</strong> - Version controlled in Git</li>
                        <li>• ✅ <strong>Cross-Device Sync</strong> - Access from any browser</li>
                      </ul>
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div className="text-sm text-gray-600">
                      <strong>Setup Steps:</strong>
                      <ol className="mt-2 space-y-2 ml-4">
                        <li className="flex items-start">
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2 mt-0.5">1</span>
                          Go to{' '}
                          <a 
                            href="https://github.com/settings/tokens" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline mx-1 inline-flex items-center"
                          >
                            GitHub Tokens
                            <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                          and create a new token
                        </li>
                        <li className="flex items-start">
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2 mt-0.5">2</span>
                          Select <code className="px-1 py-0.5 bg-gray-100 rounded text-xs">repo</code> permissions
                        </li>
                        <li className="flex items-start">
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2 mt-0.5">3</span>
                          Fill in your details below
                        </li>
                      </ol>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="owner" className="text-gray-700">GitHub Username</Label>
                        <Input
                          id="owner"
                          placeholder="your-username"
                          value={config.owner}
                          onChange={(e) => handleInputChange('owner', e.target.value)}
                          className="bg-white border-gray-300"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="repo" className="text-gray-700">Repository Name</Label>
                        <Input
                          id="repo"
                          placeholder="balance-sheet-data"
                          value={config.repo}
                          onChange={(e) => handleInputChange('repo', e.target.value)}
                          className="bg-white border-gray-300"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="token" className="text-gray-700">Personal Access Token</Label>
                      <Input
                        id="token"
                        type="password"
                        placeholder="ghp_xxxxxxxxxxxx"
                        value={config.token}
                        onChange={(e) => handleInputChange('token', e.target.value)}
                        className="bg-white border-gray-300"
                      />
                      <p className="text-xs text-gray-500">
                        This token is stored locally and used to save your data to your GitHub repository.
                      </p>
                    </div>

                    <Button 
                      onClick={handleSetupGitHub}
                      disabled={isConfiguring || !config.owner || !config.repo || !config.token}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {isConfiguring ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Configuring GitHub Storage...
                        </>
                      ) : (
                        <>
                          <Github className="w-4 h-4 mr-2" />
                          Set Up GitHub Storage
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default GitHubSetup;