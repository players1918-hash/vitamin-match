import { createRepository, getGitHubUsername } from '../server/github-client';
import { execSync } from 'child_process';

async function pushToGitHub() {
  const repoName = 'vitamin-match';
  const description = 'VitaminMatch - 영양제 비서: 건강기능식품 추천 및 분석 플랫폼';
  
  try {
    console.log('📦 GitHub에 리포지토리 생성 중...');
    
    const username = await getGitHubUsername();
    console.log(`👤 GitHub 사용자: ${username}`);
    
    const repo = await createRepository(repoName, description, false);
    console.log(`✅ 리포지토리 생성 완료: ${repo.html_url}`);
    
    console.log('🔗 Git remote 설정 중...');
    try {
      execSync('git remote remove origin', { stdio: 'pipe' });
    } catch (e) {
    }
    
    execSync(`git remote add origin ${repo.clone_url}`, { stdio: 'inherit' });
    
    console.log('📤 코드 푸시 중...');
    execSync('git add .', { stdio: 'inherit' });
    execSync('git commit -m "Initial commit: VitaminMatch 영양제 비서" --allow-empty', { stdio: 'inherit' });
    execSync('git branch -M main', { stdio: 'inherit' });
    execSync('git push -u origin main --force', { stdio: 'inherit' });
    
    console.log('\n🎉 GitHub 업로드 완료!');
    console.log(`🔗 리포지토리 URL: ${repo.html_url}`);
    
  } catch (error: any) {
    if (error.status === 422) {
      console.log('⚠️ 리포지토리가 이미 존재합니다. 기존 리포지토리에 푸시합니다...');
      const username = await getGitHubUsername();
      const repoUrl = `https://github.com/${username}/${repoName}`;
      
      try {
        execSync('git remote remove origin', { stdio: 'pipe' });
      } catch (e) {}
      
      execSync(`git remote add origin ${repoUrl}.git`, { stdio: 'inherit' });
      execSync('git add .', { stdio: 'inherit' });
      execSync('git commit -m "Update: VitaminMatch 영양제 비서" --allow-empty', { stdio: 'inherit' });
      execSync('git branch -M main', { stdio: 'inherit' });
      execSync('git push -u origin main --force', { stdio: 'inherit' });
      
      console.log('\n🎉 GitHub 업로드 완료!');
      console.log(`🔗 리포지토리 URL: ${repoUrl}`);
    } else {
      console.error('❌ 오류 발생:', error.message);
      throw error;
    }
  }
}

pushToGitHub();
