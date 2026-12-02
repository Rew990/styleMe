import { useEffect, useState } from 'react';
import { ClothingItem } from '../../models/ClothingItem';
import { addItem, getItem, updateItem } from './repository';
import { ItemErrors, validateItem } from './validation';
import { pickFromGallery, PhotoPermissionError, takePhoto } from '../../services/imagePicker';

// No editId = Add Item. An editId = Edit Item: the form starts filled in with that item.
export function useAddItemViewModel(onSaved: (item: ClothingItem) => void, editId?: string) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState('');
  const [season, setSeason] = useState('All');
  const [occasion, setOccasion] = useState('Casual');
  const [errors, setErrors] = useState<ItemErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [savedPhotoUri, setSavedPhotoUri] = useState<string | null>(null); // the photo before editing
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    getItem(editId)
      .then((item) => {
        if (!item) return setFormError('This item no longer exists');
        setName(item.name);
        setCategory(item.category);
        setColor(item.color);
        setSeason(item.season);
        setOccasion(item.occasion);
        setPhotoUri(item.imageUri || null);
        setSavedPhotoUri(item.imageUri || null);
      })
      .catch(() => setFormError('Could not load this item'));
  }, [editId]);

  // source is the camera or the gallery. Cancelling keeps the current photo.
  async function pickPhoto(source: () => Promise<string | null>) {
    setPhotoError(null);
    try {
      const uri = await source();
      if (uri) setPhotoUri(uri);
    } catch (e) {
      setPhotoError(
        e instanceof PhotoPermissionError
          ? `${e.message}. Turn it on in your phone's Settings to add a photo.`
          : 'Could not get the photo. Try again.'
      );
    }
  }

  async function save() {
    const found = validateItem(name, category, color);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    try {
      const fields = { name: name.trim(), category, color: color.trim(), season, occasion, imageUri: '' };
      const item = editId
        ? // undefined = photo not changed, so the repository keeps it
          await updateItem(editId, fields, photoUri === savedPhotoUri ? undefined : photoUri)
        : await addItem(fields, photoUri);
      onSaved(item);
    } catch {
      setFormError('Could not save the item. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return {
    name, setName, category, setCategory, color, setColor,
    season, setSeason, occasion, setOccasion,
    errors, formError, saving, save,
    isEditing: !!editId,
    photoUri, photoError,
    takePhoto: () => pickPhoto(takePhoto),
    choosePhoto: () => pickPhoto(pickFromGallery),
    removePhoto: () => setPhotoUri(null),
  };
}
