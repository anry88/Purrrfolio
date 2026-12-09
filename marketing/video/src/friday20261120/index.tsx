import '../index.css';
import {Composition, registerRoot} from 'remotion';
import {WormFriendVideo, WormFriendThumbnailMystery, WormFriendThumbnailPoster} from './WormFriend';

const Root: React.FC = () => <>
  <Composition id="WormFriend20261120" component={WormFriendVideo} durationInFrames={810} fps={30} width={1080} height={1920}/>
  <Composition id="WormFriendThumbnailMystery" component={WormFriendThumbnailMystery} durationInFrames={1} fps={30} width={1080} height={1920}/>
  <Composition id="WormFriendThumbnailPoster" component={WormFriendThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920}/>
</>;
registerRoot(Root);
