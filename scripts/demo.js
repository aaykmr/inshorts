#!/usr/bin/env node

/**
 * Demo script to test the IPL Dashboard API
 * Run with: node scripts/demo.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api/scrape';

async function testAPI() {
  try {
    console.log('🚀 Testing IPL Dashboard API...\n');
    
    const response = await axios.get(API_URL);
    const data = response.data;
    
    if (data.success) {
      console.log('✅ API Response Successful');
      console.log(`📅 Last Updated: ${data.lastUpdated}`);
      console.log(`🕐 Current Time: ${new Date().toISOString()}\n`);
      
      if (data.data) {
        console.log('📊 Data Summary:');
        console.log(`   Live Match: ${data.data.liveMatch ? 'Yes' : 'No'}`);
        console.log(`   Upcoming Matches: ${data.data.upcomingMatches?.length || 0}`);
        console.log(`   Points Table Entries: ${data.data.pointsTable?.length || 0}`);
        console.log(`   Schedule Entries: ${data.data.schedule?.length || 0}\n`);
        
        if (data.data.liveMatch) {
          console.log('🏏 Live Match Details:');
          console.log(`   ${data.data.liveMatch.homeTeam.name} vs ${data.data.liveMatch.awayTeam.name}`);
          console.log(`   Score: ${data.data.liveMatch.homeScore} vs ${data.data.liveMatch.awayScore}`);
          console.log(`   Venue: ${data.data.liveMatch.venue}\n`);
        }
        
        if (data.data.pointsTable && data.data.pointsTable.length > 0) {
          console.log('🏆 Points Table (Top 3):');
          data.data.pointsTable.slice(0, 3).forEach((entry, index) => {
            console.log(`   ${index + 1}. ${entry.team.name} - ${entry.points} points (NRR: ${entry.netRunRate})`);
          });
        }
      }
    } else {
      console.log('❌ API Response Failed');
      console.log(`Error: ${data.error}`);
    }
  } catch (error) {
    console.error('💥 Error testing API:', error.message);
    console.log('\n💡 Make sure the development server is running:');
    console.log('   npm run dev');
  }
}

// Run the test
testAPI();
