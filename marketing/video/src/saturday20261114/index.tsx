import '../index.css';
import {Composition, registerRoot} from 'remotion';
import {WormFriendShort, WormThumbnailClose, WormThumbnailPoster} from './WormFriend';

const Root: React.FC = () => <>
  <Composition id="WormFriendShort20261114" component={WormFriendShort} durationInFrames={720} fps={30} width={1080} height={1920}/>
  <Composition id="WormThumbnailClose20261114" component={WormThumbnailClose} durationInFrames={1} fps={30} width={1080} height={1920}/>
  <Composition id="WormThumbnailPoster20261114" component={WormThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920}/>
</>;
registerRoot(Root);
