import React, { useState, useEffect } from 'react';
import { 
  Typography, Box, Container, Grid, Card, CardContent, 
  CardActions, TextField, Button, IconButton, Chip, 
  Dialog, DialogTitle, DialogContent, DialogActions,
  MenuItem, Select, FormControl, InputLabel, Alert,
  CircularProgress, Divider, Tabs, Tab, FormHelperText,
  Paper, alpha, useTheme
} from '@mui/material';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

// Icons
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import EmailIcon from '@mui/icons-material/Email';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const EmailTemplatesPage = () => {
  const theme = useTheme();
  const { currentUser } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [filteredTemplates, setFilteredTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [tabValue, setTabValue] = useState(0);
  
  // Form states
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [variables, setVariables] = useState([]);
  const [isDefault, setIsDefault] = useState(false);
  const [variableInput, setVariableInput] = useState('');
  const [formErrors, setFormErrors] = useState({});
  
  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [templateToView, setTemplateToView] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState(null);
  
  const categories = [
    'Demande GID',
    'Demande GIR',
    'Renouvellement Certificat',
    'Création Certificat',
    'Autre'
  ];
  
  // Fetch templates on component mount
  useEffect(() => {
    fetchTemplates();
  }, []);
  
  // Filter templates when category changes
  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredTemplates(templates);
    } else {
      setFilteredTemplates(templates.filter(template => template.category === selectedCategory));
    }
  }, [selectedCategory, templates]);
  
  const fetchTemplates = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get('/api/email-templates');
      
      if (response.data.success) {
        setTemplates(response.data.templates);
        setFilteredTemplates(response.data.templates);
      } else {
        setError('Erreur lors de la récupération des modèles');
      }
      
      setLoading(false);
    } catch (err) {
      setError('Erreur lors de la récupération des modèles: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  const handleOpenDialog = (template = null) => {
    if (template) {
      // Edit mode
      setCurrentTemplate(template);
      setName(template.name);
      setSubject(template.subject);
      setContent(template.content);
      setCategory(template.category);
      setVariables(template.variables || []);
      setIsDefault(template.isDefault || false);
    } else {
      // Create mode
      setCurrentTemplate(null);
      setName('');
      setSubject('');
      setContent('');
      setCategory('');
      setVariables([]);
      setIsDefault(false);
    }
    
    setFormErrors({});
    setOpenDialog(true);
  };
  
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentTemplate(null);
  };
  
  const handleAddVariable = () => {
    if (variableInput.trim()) {
      setVariables([...variables, variableInput.trim()]);
      setVariableInput('');
    }
  };
  
  const handleRemoveVariable = (index) => {
    setVariables(variables.filter((_, i) => i !== index));
  };
  
  const validateForm = () => {
    const errors = {};
    
    if (!name.trim()) errors.name = 'Le nom est requis';
    if (!subject.trim()) errors.subject = 'Le sujet est requis';
    if (!content.trim()) errors.content = 'Le contenu est requis';
    if (!category) errors.category = 'La catégorie est requise';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const templateData = {
        name,
        subject,
        content,
        category,
        variables,
        isDefault
      };
      
      let response;
      
      if (currentTemplate) {
        // Update existing template
        response = await axios.put(`/api/email-templates/${currentTemplate._id}`, templateData);
      } else {
        // Create new template
        response = await axios.post('/api/email-templates', templateData);
      }
      
      if (response.data.success) {
        setSuccess(response.data.message);
        fetchTemplates();
        handleCloseDialog();
      } else {
        setError('Erreur: ' + response.data.message);
      }
      
      setLoading(false);
    } catch (err) {
      setError('Erreur: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };
  
  const handleViewTemplate = (template) => {
    setTemplateToView(template);
    setViewDialogOpen(true);
  };
  
  const handleCloseViewDialog = () => {
    setViewDialogOpen(false);
    setTemplateToView(null);
  };
  
  const handleDeleteClick = (template) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };
  
  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setTemplateToDelete(null);
  };
  
  const handleDeleteTemplate = async () => {
    if (!templateToDelete) return;
    
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.delete(`/api/email-templates/${templateToDelete._id}`);
      
      if (response.data.success) {
        setSuccess(response.data.message);
        fetchTemplates();
        handleCloseDeleteDialog();
      } else {
        setError('Erreur: ' + response.data.message);
      }
      
      setLoading(false);
    } catch (err) {
      setError('Erreur: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };
  
  const getCategoryColor = (category) => {
    switch(category) {
      case 'Demande GID':
        return theme.palette.primary.main;
      case 'Demande GIR':
        return theme.palette.secondary.main;
      case 'Renouvellement Certificat':
        return theme.palette.success.main;
      case 'Création Certificat':
        return theme.palette.info.main;
      default:
        return theme.palette.warning.main;
    }
  };
  
  // Format the date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };
  
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Modèles d'Email
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Gérez vos modèles d'emails pour différentes situations (demandes GID/GIR, certificats, etc.)
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}
      </Box>
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Paper 
          elevation={0}
          sx={{ 
            display: 'flex', 
            overflow: 'auto',
            bgcolor: alpha(theme.palette.primary.main, 0.03),
            borderRadius: 2
          }}
        >
          <Tabs 
            value={selectedCategory === 'all' ? 0 : categories.indexOf(selectedCategory) + 1}
            onChange={(e, newValue) => {
              if (newValue === 0) {
                setSelectedCategory('all');
              } else {
                setSelectedCategory(categories[newValue - 1]);
              }
            }}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 500,
                minWidth: 120
              }
            }}
          >
            <Tab label="Tous les modèles" />
            {categories.map(cat => (
              <Tab key={cat} label={cat} />
            ))}
          </Tabs>
        </Paper>
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          size="large"
        >
          Nouveau modèle
        </Button>
      </Box>
      
      {loading && !openDialog ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : filteredTemplates.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Aucun modèle trouvé
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Commencez par créer un nouveau modèle d'email
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ mt: 2 }}
          >
            Créer un modèle
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredTemplates.map(template => (
            <Grid item xs={12} md={6} lg={4} key={template._id}>
              <Card 
                elevation={1}
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  '&:hover': {
                    boxShadow: 3
                  },
                  transition: 'box-shadow 0.3s ease-in-out',
                  position: 'relative'
                }}
              >
                {template.isDefault && (
                  <Chip
                    label="Par défaut"
                    size="small"
                    color="primary"
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      zIndex: 1
                    }}
                  />
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ mb: 2 }}>
                    <Chip 
                      label={template.category}
                      size="small"
                      sx={{ 
                        bgcolor: alpha(getCategoryColor(template.category), 0.1),
                        color: getCategoryColor(template.category),
                        fontWeight: 500
                      }}
                    />
                  </Box>
                  
                  <Typography variant="h6" component="h2" gutterBottom noWrap>
                    {template.name}
                  </Typography>
                  
                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    gutterBottom
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      mb: 1
                    }}
                  >
                    <strong>Sujet:</strong> {template.subject}
                  </Typography>
                  
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      mb: 1
                    }}
                  >
                    {template.content.substring(0, 120)}
                    {template.content.length > 120 ? '...' : ''}
                  </Typography>
                  
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Créé le {formatDate(template.createdAt)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Par {template.createdBy?.username || 'Utilisateur inconnu'}
                    </Typography>
                  </Box>
                  
                  {template.variables.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight="bold">
                        Variables:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                        {template.variables.map((variable, index) => (
                          <Chip 
                            key={index} 
                            label={variable} 
                            size="small" 
                            variant="outlined"
                            sx={{ fontSize: '0.7rem' }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </CardContent>
                
                <Divider />
                
                <CardActions sx={{ justifyContent: 'space-between', px: 2, py: 1 }}>
                  <Button 
                    size="small" 
                    onClick={() => handleViewTemplate(template)}
                    startIcon={<EmailIcon />}
                  >
                    Voir
                  </Button>
                  <Box>
                    <IconButton 
                      size="small" 
                      onClick={() => handleOpenDialog(template)}
                      color="primary"
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      onClick={() => handleDeleteClick(template)}
                      color="error"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      
      {/* Create/Edit Template Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {currentTemplate ? 'Modifier le modèle' : 'Créer un nouveau modèle'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Nom du modèle"
                fullWidth
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={!!formErrors.name}
                helperText={formErrors.name}
                margin="normal"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="normal" error={!!formErrors.category}>
                <InputLabel>Catégorie</InputLabel>
                <Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  label="Catégorie"
                >
                  {categories.map(cat => (
                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                  ))}
                </Select>
                {formErrors.category && (
                  <FormHelperText>{formErrors.category}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                label="Sujet de l'email"
                fullWidth
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                error={!!formErrors.subject}
                helperText={formErrors.subject}
                margin="normal"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                label="Contenu de l'email"
                fullWidth
                multiline
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                error={!!formErrors.content}
                helperText={formErrors.content}
                margin="normal"
              />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Variables
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Ajoutez des variables qui pourront être remplacées dans le modèle (ex: {'{nom}'}, {'{date}'})
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <TextField
                  label="Nouvelle variable"
                  size="small"
                  value={variableInput}
                  onChange={(e) => setVariableInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddVariable();
                    }
                  }}
                  sx={{ flexGrow: 1, mr: 1 }}
                />
                <Button 
                  variant="outlined" 
                  onClick={handleAddVariable}
                  disabled={!variableInput.trim()}
                >
                  Ajouter
                </Button>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                {variables.map((variable, index) => (
                  <Chip
                    key={index}
                    label={variable}
                    onDelete={() => handleRemoveVariable(index)}
                  />
                ))}
                {variables.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Aucune variable ajoutée
                  </Typography>
                )}
              </Box>
            </Grid>
            
            <Grid item xs={12}>
              <FormControl>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    id="isDefault"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                  />
                  <label htmlFor="isDefault" style={{ marginLeft: 8 }}>
                    Définir comme modèle par défaut pour cette catégorie
                  </label>
                </Box>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : currentTemplate ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* View Template Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={handleCloseViewDialog}
        maxWidth="md"
        fullWidth
      >
        {templateToView && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h6">
                  {templateToView.name}
                </Typography>
                <Chip 
                  label={templateToView.category}
                  size="small"
                  sx={{ 
                    bgcolor: alpha(getCategoryColor(templateToView.category), 0.1),
                    color: getCategoryColor(templateToView.category)
                  }}
                />
              </Box>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Sujet:
                </Typography>
                <Paper 
                  variant="outlined" 
                  sx={{ 
                    p: 2, 
                    bgcolor: alpha(theme.palette.primary.main, 0.03),
                    borderRadius: 1
                  }}
                >
                  <Typography variant="body1">
                    {templateToView.subject}
                  </Typography>
                </Paper>
              </Box>
              
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Contenu:
              </Typography>
              <Paper 
                variant="outlined" 
                sx={{ 
                  p: 2, 
                  whiteSpace: 'pre-wrap',
                  minHeight: 200,
                  bgcolor: alpha(theme.palette.primary.main, 0.03),
                  borderRadius: 1
                }}
              >
                <Typography variant="body1">
                  {templateToView.content}
                </Typography>
              </Paper>
              
              {templateToView.variables.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Variables:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {templateToView.variables.map((variable, index) => (
                      <Chip 
                        key={index} 
                        label={variable} 
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}
              
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Créé par: {templateToView.createdBy?.username || 'Utilisateur inconnu'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Le {formatDate(templateToView.createdAt)}
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseViewDialog}>Fermer</Button>
              <Button 
                startIcon={<EditIcon />}
                color="primary"
                onClick={() => {
                  handleCloseViewDialog();
                  handleOpenDialog(templateToView);
                }}
              >
                Modifier
              </Button>
              <Button 
                startIcon={<FileCopyIcon />}
                variant="contained"
                onClick={() => {
                  navigator.clipboard.writeText(templateToView.content);
                  setSuccess('Contenu copié dans le presse-papiers');
                  setTimeout(() => setSuccess(''), 3000);
                }}
              >
                Copier
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
      >
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer le modèle "{templateToDelete?.name}"?
            Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Annuler</Button>
          <Button 
            onClick={handleDeleteTemplate} 
            color="error"
            variant="contained"
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EmailTemplatesPage; 