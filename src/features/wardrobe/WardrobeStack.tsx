import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WardrobeScreen from './screens/Wardrobe';
import AddItemScreen from './screens/AddItemScreen';
import ItemDetailsScreen from './screens/ItemDetailsScreen';
import HeaderLogo from '@/components/HeaderLogo';

export type WardrobeStackParamList = {
  WardrobeList: undefined;
  AddItem: { id?: string } | undefined; // an id opens it as Edit Item
  ItemDetails: { id: string };
};

const Stack = createNativeStackNavigator<WardrobeStackParamList>();
// The Wardrobe tab: the list, with Add item and Item details opening on top.
export default function WardrobeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTitle: () => <HeaderLogo/>}}>
      <Stack.Screen name="WardrobeList" options={{ title: 'My wardrobe' }}>
        {({ navigation }) => (
          <WardrobeScreen
            onAddItem={() => navigation.navigate('AddItem')}
            onOpenItem={(id) => navigation.navigate('ItemDetails', { id })}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="AddItem"
        options={({ route }) => ({ title: route.params?.id ? 'Edit item' : 'Add item' })}
      >
        {({ navigation, route }) => (
          <AddItemScreen itemId={route.params?.id} onSaved={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="ItemDetails" options={{ title: 'Item details' }}>
        {({ navigation, route }) => (
          <ItemDetailsScreen
            id={route.params.id}
            onDeleted={() => navigation.goBack()}
            onEdit={() => navigation.navigate('AddItem', { id: route.params.id })}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}