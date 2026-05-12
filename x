import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Onboarding'), 1200);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.screen}>
      <View style={styles.logoBox}>
        <Ionicons name="shield-checkmark" size={48} color="#292381" />
      </View>
      <Text style={styles.title}>MUSAEID</Text>
      <Text style={styles.subtitle}>RELIABLE SUPPORT</Text>
      <View style={styles.progressTrack}><View style={styles.progressFill} /></View>
      <Text style={styles.loading}>Initializing app...</Text>
    </View>
  );
}
const styles = StyleSheet.create({screen:{flex:1,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',padding:24},logoBox:{width:92,height:92,borderRadius:24,backgroundColor:'#F0F1F8',alignItems:'center',justifyContent:'center'},title:{marginTop:22,fontSize:24,fontWeight:'900',color:'#292381'},subtitle:{marginTop:6,color:'#A0A8B8',fontWeight:'800',letterSpacing:2},progressTrack:{position:'absolute',bottom:78,left:42,right:42,height:8,borderRadius:10,backgroundColor:'#ECEEF5'},progressFill:{width:'78%',height:8,borderRadius:10,backgroundColor:'#292381'},loading:{position:'absolute',bottom:96,left:42,color:'#7A849B',fontSize:12,fontWeight:'700'}});
